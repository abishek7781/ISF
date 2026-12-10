import { useEffect, useRef } from 'react'
import { Reveal } from './ui'
import { useI18n } from '../i18n'
import countriesTopology from 'world-atlas/countries-110m.json'
import { feature } from 'topojson-client'
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { geoArea, geoEquirectangular, geoPath } from 'd3-geo'

// Kept in lockstep with the five destination cards in Reach.
const LOCATIONS: [flag: string, lon: number, lat: number][] = [
  ['in', 80.27, 13.08], // Chennai, India
  ['in', 92.66, 11.74], // Andaman & Nicobar Islands
  ['cn', 115.46, 38.87], // Baoding, China
  ['us', -98.58, 39.83], // United States
  ['th', 100.99, 15.87], // Thailand
]
const area = ([[x0, y0], [x1, y1]]: [[number, number], [number, number]]) => (x1 - x0) * (y1 - y0)

const countries = feature(countriesTopology as never, countriesTopology.objects.countries as never) as unknown as FeatureCollection<Polygon | MultiPolygon>
// Antarctica and tiny islands are left out so the map doesn't look speckled.
const MIN_AREA = .0006 // steradians, about 24,000 km²
const isLarge = (coordinates: Polygon['coordinates']) => geoArea({ type: 'Polygon', coordinates }) > MIN_AREA
const world: FeatureCollection<MultiPolygon> = {
  type: 'FeatureCollection',
  features: countries.features.filter((c) => String(c.id) !== '010').map((c) => ({
    ...c,
    geometry: { type: 'MultiPolygon', coordinates: (c.geometry.type === 'Polygon' ? [c.geometry.coordinates] : c.geometry.coordinates).filter(isLarge) },
  })),
}
const FLAG_COUNTRIES = new Map([['356', 'in'], ['156', 'cn'], ['840', 'us'], ['764', 'th']])
const NAMES: Record<string, string> = { in: 'India', cn: 'China', us: 'United States', th: 'Thailand' }

// Each large landmass gets its own flag (US mainland and Alaska are far apart).
const flagShapes = world.features.flatMap((country) => {
  const flag = FLAG_COUNTRIES.get(String(country.id))
  if (!flag) return []
  const g = country.geometry
  const parts: Feature<Polygon>[] = g.coordinates
    .map((coordinates) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates } }))
  const largest = Math.max(...parts.map((p) => geoArea(p)))
  return parts.map((shape) => ({ shape, flag, large: geoArea(shape) > largest * .1 }))
})

/** A flat world map; the countries we have worked in are filled with their flags. */
export default function ProjectGlobe() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { t } = useI18n()
  const translate = useRef(t)
  translate.current = t

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context) return
    const flagImages = new Map<string, HTMLImageElement>()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const base = document.createElement('canvas') // plain world, redrawn only on resize or theme change
    const lift = new Map<string, number>([...FLAG_COUNTRIES.values()].map((f) => [f, 0]))
    let hover = '', frame = 0, width = 0, height = 0, dpr = 1, dark = false
    let projection = geoEquirectangular()
    let shapes: { flag: string; large: boolean; mid: number; outline: Path2D; box: [[number, number], [number, number]] }[] = []

    const layout = () => {
      width = element.clientWidth; height = element.clientHeight
      if (!width || !height) return
      dpr = Math.min(devicePixelRatio || 1, 2)
      element.width = base.width = Math.round(width * dpr); element.height = base.height = Math.round(height * dpr)
      dark = document.documentElement.dataset.theme === 'dark'
      // Straight, rectangular map showing every country (Antarctica aside).
      const scale = width / (2 * Math.PI)
      projection = geoEquirectangular().scale(scale).translate([width / 2, scale * 84 * Math.PI / 180])
      const g = base.getContext('2d')!
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.fillStyle = dark ? 'rgba(120,232,59,.55)' : 'rgba(120,232,59,.5)'
      g.strokeStyle = dark ? 'rgba(207,255,211,.45)' : 'rgba(20,96,42,.5)'
      g.lineWidth = .6
      const basePath = geoPath(projection, g)
      world.features.forEach((country) => { g.beginPath(); basePath(country); g.fill(); g.stroke() })
      const measure = geoPath(projection)
      shapes = flagShapes.map(({ shape, flag, large }) => {
        const box = measure.bounds(shape)
        // India's north-east reaches far right, so its emblem follows the centre of mass instead.
        const mid = flag === 'in' ? measure.centroid(shape)[0] : (box[0][0] + box[1][0]) / 2
        return { flag, large, outline: new Path2D(measure(shape)!), box, mid }
      })
      draw()
    }

    const draw = () => {
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, element.width, element.height)
      context.drawImage(base, 0, 0)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const dots = LOCATIONS.map(([flag, ...location]) => ({ flag, at: projection(location)! }))
      // The hovered country is drawn last so it sits above its neighbours.
      const order = [...lift.keys()].sort((a, b) => lift.get(a)! - lift.get(b)!)
      order.forEach((flag) => {
        const image = flagImages.get(flag)
        const parts = shapes.filter((s) => s.flag === flag)
        const main = parts.filter((s) => s.large).sort((a, b) => area(b.box) - area(a.box))[0]
        if (!main) return
        const up = lift.get(flag)!
        // Thailand is drawn a little larger than life so its flag can be read.
        const rest = flag === 'th' ? 1.5 : 1
        const zoom = rest * (1 + up * (flag === 'th' ? .55 : .14))
        context.save()
        parts.forEach((part) => {
          const own = part.large ? part : main
          const [[x0, y0], [x1, y1]] = own.box
          const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
          context.save()
          context.translate(cx, cy - up * 7); context.scale(zoom, zoom); context.translate(-cx, -cy)
          if (up > .01) {
            context.save()
            context.shadowColor = `rgba(0,0,0,${(dark ? .75 : .4) * up})`; context.shadowBlur = 18 * up * dpr; context.shadowOffsetY = 9 * up * dpr
            context.fillStyle = '#fff'; context.fill(part.outline)
            context.restore()
          }
          context.save(); context.clip(part.outline)
          if (image?.complete && image.naturalWidth) {
            const scale = Math.max(2 * Math.max(own.mid - x0, x1 - own.mid) / image.naturalWidth, (y1 - y0) / image.naturalHeight)
            const w = image.naturalWidth * scale, h = image.naturalHeight * scale
            context.drawImage(image, own.mid - w / 2, cy - h / 2, w, h)
          }
          context.restore()
          context.strokeStyle = dark ? 'rgba(236,255,238,.92)' : 'rgba(20,96,42,.9)'; context.lineWidth = .85 / zoom; context.stroke(part.outline)
          context.restore()
        })
        context.restore()
        const [[x0, y0], [x1, y1]] = main.box
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
        dots.filter((d) => d.flag === flag).forEach(({ at: [x, y] }) => {
          context.beginPath(); context.arc(cx + (x - cx) * zoom, cy + (y - cy) * zoom - up * 7, Math.max(2.5, width * .0028), 0, Math.PI * 2)
          context.fillStyle = dark ? '#80D5FF' : '#1769D2'; context.fill()
          context.strokeStyle = dark ? '#071426' : '#fff'; context.lineWidth = 1.3; context.stroke()
        })
      })
      order.forEach((flag) => {
        const up = lift.get(flag)!
        const main = shapes.filter((s) => s.flag === flag && s.large).sort((a, b) => area(b.box) - area(a.box))[0]
        if (up < .01 || !main) return
        const text = translate.current(NAMES[flag])
        context.save()
        context.globalAlpha = up
        context.font = `600 14px ${getComputedStyle(element).fontFamily}`
        context.textAlign = 'center'; context.textBaseline = 'middle'
        const w = context.measureText(text).width + 24, h = 30
        const x = Math.min(Math.max(main.mid, w / 2 + 4), width - w / 2 - 4)
        const y = Math.max(main.box[0][1] - 30 - up * 8, h / 2 + 2)
        context.fillStyle = dark ? '#fff' : '#0E2447'
        context.beginPath(); context.roundRect(x - w / 2, y - h / 2, w, h, 8); context.fill()
        context.fillStyle = dark ? '#0E2447' : '#fff'
        context.fillText(text, x, y + 1)
        context.restore()
      })
    }

    const animate = () => {
      let moving = false
      lift.forEach((value, flag) => {
        const target = flag === hover ? 1 : 0
        const next = reduce || Math.abs(target - value) < .01 ? target : value + (target - value) * .2
        lift.set(flag, next)
        if (next !== target) moving = true
      })
      draw()
      frame = moving ? requestAnimationFrame(animate) : 0
    }

    const setHover = (flag: string) => {
      if (flag === hover) return
      hover = flag
      element.style.cursor = flag ? 'pointer' : ''
      if (!frame) frame = requestAnimationFrame(animate)
    }
    const onMove = (event: PointerEvent) => {
      const r = element.getBoundingClientRect()
      const x = event.clientX - r.left, y = event.clientY - r.top
      context.setTransform(1, 0, 0, 1, 0, 0)
      const hit = shapes.find((s) => context.isPointInPath(s.outline, x, y))
      // Thailand is small, so pointing close to it counts too.
      const th = shapes.find((s) => s.flag === 'th' && s.large)
      const nearTh = th && Math.hypot(x - (th.box[0][0] + th.box[1][0]) / 2, y - (th.box[0][1] + th.box[1][1]) / 2) < (th.box[1][1] - th.box[0][1]) * .6
      setHover(nearTh ? 'th' : hit?.flag ?? '')
    }
    const onLeave = () => setHover('')

    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerdown', onMove)
    element.addEventListener('pointerleave', onLeave)
    FLAG_COUNTRIES.forEach((flag) => {
      const image = new Image()
      image.onload = draw
      image.src = `/assets/flags/${flag}.svg`
      flagImages.set(flag, image)
    })
    const resize = new ResizeObserver(layout)
    resize.observe(element)
    const theme = new MutationObserver(layout)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    layout()
    return () => {
      resize.disconnect(); theme.disconnect(); cancelAnimationFrame(frame)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerdown', onMove)
      element.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <Reveal className="project-globe"><canvas ref={canvas} role="img" aria-label={t('Global map of our project locations')} /></Reveal>
}
