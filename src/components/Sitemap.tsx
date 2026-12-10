import { useState, type ReactNode, type SVGProps } from 'react'
import { Link } from 'react-router-dom'

type Kind = 'badminton' | 'football' | 'clubhouse' | 'basketball' | 'tennis' | 'track' | 'pickleball' | 'pool' | 'cricket'
type Venue = { name: string; to: string; kind: Kind; group: 0 | 1 | 2; x: number; y: number; w: number; h: number }

const GROUPS = [['Explore', '#78E83B'], ['Plan your project', '#4FC3F7'], ['Helpful information', '#FFB347']] as const

// positions on a 1200 x 780 site plan
const VENUES: Venue[] = [
  { name: 'Products', to: '/products', kind: 'badminton', group: 0, x: 40, y: 60, w: 250, h: 140 },
  { name: 'Portfolio', to: '/portfolio', kind: 'football', group: 0, x: 310, y: 60, w: 230, h: 140 },
  { name: 'About', to: '/about', kind: 'clubhouse', group: 0, x: 40, y: 222, w: 500, h: 108 },
  { name: 'Court designer', to: '/designer', kind: 'basketball', group: 1, x: 660, y: 60, w: 240, h: 130 },
  { name: 'Contact', to: '/contact', kind: 'tennis', group: 1, x: 920, y: 60, w: 240, h: 130 },
  { name: 'Certifications', to: '/about#certifications', kind: 'track', group: 1, x: 660, y: 212, w: 240, h: 118 },
  { name: 'Our services', to: '/#services', kind: 'pickleball', group: 1, x: 920, y: 212, w: 240, h: 118 },
  { name: 'FAQ', to: '/#faq', kind: 'pool', group: 2, x: 130, y: 505, w: 370, h: 205 },
  { name: 'Privacy policy', to: '/privacy', kind: 'cricket', group: 2, x: 700, y: 505, w: 370, h: 205 },
]
const HUB = { x: 600, y: 415 }

const line: SVGProps<SVGGElement> = { fill: 'none', stroke: '#fff', strokeWidth: 1.8 }

/** A top-down court drawn to fill the given box. */
function Court({ kind, x, y, w, h }: { kind: Kind; x: number; y: number; w: number; h: number }) {
  const cx = x + w / 2, cy = y + h / 2
  const box = (f: string, pad = 0, r = 6) => <rect x={x + pad} y={y + pad} width={w - pad * 2} height={h - pad * 2} rx={r} fill={f} />
  // playing area inside the surround
  const m = Math.min(w, h) * .13
  const L = x + m, R = x + w - m, T = y + m, B = y + h - m, pw = R - L, ph = B - T
  let art: ReactNode = null
  if (kind === 'badminton') art = (<>
    {box('url(#sm-wood)')}
    <rect x={L} y={T} width={pw} height={ph} fill="#0d7a4d" />
    <g {...line}>
      <rect x={L + 3} y={T + 3} width={pw - 6} height={ph - 6} />
      <path d={`M${L + 3} ${T + ph * .09}H${R - 3}M${L + 3} ${B - ph * .09}H${R - 3}M${L + pw * .06} ${T + 3}V${B - 3}M${R - pw * .06} ${T + 3}V${B - 3}M${cx - pw * .15} ${T + 3}V${B - 3}M${cx + pw * .15} ${T + 3}V${B - 3}M${L + 3} ${cy}H${cx - pw * .15}M${cx + pw * .15} ${cy}H${R - 3}`} />
    </g>
    <path d={`M${cx} ${T - 6}V${B + 6}`} stroke="#111" strokeOpacity=".35" strokeWidth="7" />
    <path d={`M${cx} ${T - 6}V${B + 6}`} stroke="#fff" strokeWidth="2.5" strokeDasharray="2 2" />
    <circle cx={cx} cy={T - 7} r="4" fill="#c9ced6" /><circle cx={cx} cy={B + 7} r="4" fill="#c9ced6" />
  </>)
  if (kind === 'football') art = (<>
    {box('url(#sm-grass)')}
    <g {...line}>
      <rect x={L} y={T} width={pw} height={ph} />
      <path d={`M${cx} ${T}V${B}`} /><circle cx={cx} cy={cy} r={ph * .18} />
      <rect x={L} y={cy - ph * .3} width={pw * .16} height={ph * .6} /><rect x={R - pw * .16} y={cy - ph * .3} width={pw * .16} height={ph * .6} />
      <rect x={L} y={cy - ph * .15} width={pw * .06} height={ph * .3} /><rect x={R - pw * .06} y={cy - ph * .15} width={pw * .06} height={ph * .3} />
      <rect x={L - 7} y={cy - ph * .1} width="7" height={ph * .2} /><rect x={R} y={cy - ph * .1} width="7" height={ph * .2} />
    </g>
  </>)
  if (kind === 'basketball') art = (<>
    {box('url(#sm-wood)')}
    <rect x={L} y={cy - ph * .17} width={pw * .2} height={ph * .34} fill="#b3412e" /><rect x={R - pw * .2} y={cy - ph * .17} width={pw * .2} height={ph * .34} fill="#b3412e" />
    <g {...line}>
      <rect x={L} y={T} width={pw} height={ph} /><path d={`M${cx} ${T}V${B}`} /><circle cx={cx} cy={cy} r={ph * .17} />
      <rect x={L} y={cy - ph * .17} width={pw * .2} height={ph * .34} /><rect x={R - pw * .2} y={cy - ph * .17} width={pw * .2} height={ph * .34} />
      <path d={`M${L} ${T + ph * .08}H${L + pw * .09}C${L + pw * .38} ${T + ph * .12} ${L + pw * .38} ${B - ph * .12} ${L + pw * .09} ${B - ph * .08}H${L}`} />
      <path d={`M${R} ${T + ph * .08}H${R - pw * .09}C${R - pw * .38} ${T + ph * .12} ${R - pw * .38} ${B - ph * .12} ${R - pw * .09} ${B - ph * .08}H${R}`} />
    </g>
    <circle cx={L + pw * .06} cy={cy} r="4" fill="none" stroke="#ff8a3d" strokeWidth="2" /><circle cx={R - pw * .06} cy={cy} r="4" fill="none" stroke="#ff8a3d" strokeWidth="2" />
  </>)
  if (kind === 'tennis' || kind === 'pickleball') {
    const net = kind === 'tennis' ? pw * .27 : pw * .16
    art = (<>
      {box(kind === 'tennis' ? '#3c7d4a' : '#2f6f5e')}
      <rect x={L} y={T} width={pw} height={ph} fill="#2766a8" />
      {kind === 'pickleball' && <rect x={cx - net} y={T} width={net * 2} height={ph} fill="#c9663b" />}
      <g {...line}>
        <rect x={L} y={T} width={pw} height={ph} />
        {kind === 'tennis' && <path d={`M${L} ${T + ph * .13}H${R}M${L} ${B - ph * .13}H${R}`} />}
        <path d={`M${cx - net} ${kind === 'tennis' ? T + ph * .13 : T}V${kind === 'tennis' ? B - ph * .13 : B}M${cx + net} ${kind === 'tennis' ? T + ph * .13 : T}V${kind === 'tennis' ? B - ph * .13 : B}`} />
        <path d={kind === 'tennis' ? `M${cx - net} ${cy}H${cx + net}` : `M${L} ${cy}H${cx - net}M${cx + net} ${cy}H${R}`} />
      </g>
      <path d={`M${cx} ${T - 6}V${B + 6}`} stroke="#fff" strokeWidth="3" strokeDasharray="2 1.5" />
      <circle cx={cx} cy={T - 7} r="3.5" fill="#1c2430" /><circle cx={cx} cy={B + 7} r="3.5" fill="#1c2430" />
    </>)
  }
  if (kind === 'track') art = (<>
    {box('url(#sm-grass)')}
    <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} rx={(h - 10) / 2} fill="#b5482f" />
    {[10, 15, 20].map((p) => <rect key={p} x={x + p} y={y + p} width={w - p * 2} height={h - p * 2} rx={(h - p * 2) / 2} {...(line as SVGProps<SVGRectElement>)} strokeWidth=".9" />)}
    <rect x={x + 26} y={y + 26} width={w - 52} height={h - 52} rx={(h - 52) / 2} fill="url(#sm-grass)" stroke="#fff" strokeWidth="1.5" />
    <path d={`M${cx + w * .18} ${y + 5}v21`} stroke="#fff" strokeWidth="3" />
  </>)
  if (kind === 'pool') art = (<>
    {box('url(#sm-tile)')}
    <rect x={L} y={T} width={pw} height={ph} rx="4" fill="url(#sm-water)" stroke="#eaf6fb" strokeWidth="5" />
    {[1, 2, 3, 4].map((i) => (
      <g key={i}>
        <path d={`M${L + 4} ${T + ph * i / 5}H${R - 4}`} stroke="#fff" strokeWidth="3.5" strokeDasharray="7 3" />
        <path d={`M${L + 4} ${T + ph * i / 5}H${R - 4}`} stroke="#d6453a" strokeWidth="3.5" strokeDasharray="7 33" />
      </g>
    ))}
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={L - 9} y={T + ph * i / 5 + ph / 10 - 5} width="9" height="10" rx="2" fill="#274a78" />)}
  </>)
  if (kind === 'cricket') art = (<>
    {box('url(#sm-grass)')}
    <ellipse cx={cx} cy={cy} rx={pw / 2} ry={ph / 2} fill="none" stroke="#fff" strokeWidth="2.5" />
    <ellipse cx={cx} cy={cy} rx={pw * .3} ry={ph * .3} fill="none" stroke="#fff" strokeOpacity=".6" strokeDasharray="4 6" />
    <rect x={cx - pw * .17} y={cy - ph * .09} width={pw * .34} height={ph * .18} fill="#d8b77a" />
    <path d={`M${cx - pw * .13} ${cy - ph * .13}V${cy + ph * .13}M${cx + pw * .13} ${cy - ph * .13}V${cy + ph * .13}`} stroke="#fff" strokeWidth="1.5" />
    <path d={`M${cx - pw * .155} ${cy - 5}v10M${cx + pw * .155} ${cy - 5}v10`} stroke="#6b4a22" strokeWidth="3" />
    {[[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]].map(([px, py]) => <circle key={`${px}-${py}`} cx={px} cy={py} r="6" fill="#fffbe2" stroke="#7d8794" strokeWidth="3" />)}
  </>)
  if (kind === 'clubhouse') art = (<>
    <rect x={x} y={y} width={w} height={h / 2} rx="4" fill="#8996a8" />
    <rect x={x} y={cy} width={w} height={h / 2} rx="4" fill="#6f7c90" />
    {Array.from({ length: Math.floor(w / 12) }, (_, i) => <path key={i} d={`M${x + 8 + i * 12} ${y + 2}V${y + h - 2}`} stroke="#000" strokeOpacity=".16" strokeWidth="2" />)}
    {[.07, .24, .66, .83].map((p) => <rect key={p} x={x + w * p} y={y + h * .17} width={w * .09} height={h * .18} rx="2" fill="#a9d6ee" stroke="#fff" strokeOpacity=".7" />)}
    <path d={`M${x} ${cy}H${x + w}`} stroke="#d9dee6" strokeWidth="4" />
  </>)
  return <g>{art}<rect x={x} y={y} width={w} height={h} rx="6" fill="url(#sm-light)" pointerEvents="none" /></g>
}

/** Surface textures shared by every court. */
function Textures() {
  return (
    <svg width="0" height="0" className="smap-defs" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="sm-grass" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#2f8a3b" /><rect width="22" height="44" fill="#37993f" />
          <path d="M3 5l1 4M11 17l1 4M18 33l1 4M27 8l1 4M33 25l1 4M40 38l1 4M7 29l1 4M37 12l1 4" stroke="#8fd36a" strokeOpacity=".35" />
        </pattern>
        <pattern id="sm-wood" width="64" height="24" patternUnits="userSpaceOnUse">
          <rect width="64" height="24" fill="#d29d5c" /><rect width="64" height="8" fill="#dcab6b" /><rect y="16" width="64" height="8" fill="#c68f50" />
          <path d="M0 8H64M0 16H64M0 24H64M18 0V8M47 8V16M30 16V24" stroke="#8a5a2b" strokeOpacity=".45" />
        </pattern>
        <pattern id="sm-tile" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#cdd5dc" /><path d="M14 0V14H0" fill="none" stroke="#9aa6b2" /></pattern>
        <pattern id="sm-water" width="46" height="30" patternUnits="userSpaceOnUse">
          <rect width="46" height="30" fill="#1593c9" />
          <path d="M0 8Q11 2 23 8T46 8M0 23Q11 17 23 23T46 23" fill="none" stroke="#9fe6fb" strokeOpacity=".35" strokeWidth="2" />
        </pattern>
        <linearGradient id="sm-light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".24" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function Label({ x, y, text, color }: { x: number; y: number; text: string; color: string }) {
  const w = text.length * 8.6 + 34
  return (
    <g className="smap-label">
      <rect x={x - w / 2} y={y - 17} width={w} height="34" rx="17" fill="#07142a" stroke={color} strokeWidth="2" />
      <text x={x} y={y + 5} textAnchor="middle">{text}</text>
    </g>
  )
}

const route = (v: Venue) => `M${HUB.x} ${HUB.y}H${v.x + v.w / 2}V${v.y + v.h / 2}`
const TREES = [[24, 372], [64, 456], [34, 540], [48, 640], [78, 735], [565, 40], [637, 40], [560, 560], [642, 660], [1170, 372], [1135, 455], [1165, 545], [1150, 650], [1120, 735], [300, 740], [900, 742], [250, 466], [960, 466]]

export default function Sitemap() {
  const [on, setOn] = useState<string | null>(null)
  const hover = (name: string | null) => ({ onMouseEnter: () => setOn(name), onMouseLeave: () => setOn(null), onFocus: () => setOn(name), onBlur: () => setOn(null) })
  return (
    <section className="sitemap-page smap">
      <Textures />
      <div className="container smap-fit">
        <div className="smap-aside">
        <header className="smap-head">
          <div>
            <span>Site index</span>
            <h1>Sitemap</h1>
            <p>Walk around our venue. Every court takes you to a page.</p>
          </div>
          <div className="smap-help"><span>Can’t find what you need?</span><Link to="/contact">Talk to our team <span aria-hidden="true">↗</span></Link></div>
        </header>
        <ul className="smap-key">{GROUPS.map(([name, color]) => <li key={name}><i style={{ background: color }} />{name}</li>)}</ul>
        </div>

        <nav className="smap-plan" aria-label="Site plan">
          <svg viewBox="0 20 1200 740">
            <rect width="1200" height="780" fill="url(#sm-grass)" />
            <rect width="1200" height="780" fill="#04160c" opacity=".55" />
            {/* walkways */}
            <g fill="#46505f"><rect x="20" y="385" width="1160" height="60" rx="8" /><rect x="570" y="70" width="60" height="660" rx="8" /></g>
            <path d="M30 415H1170M600 80V720" stroke="#fff" strokeOpacity=".3" strokeWidth="2" strokeDasharray="14 14" />
            {TREES.map(([x, y]) => (
              <g key={`${x}-${y}`}><ellipse cx={x + 7} cy={y + 8} rx="17" ry="15" fill="#000" opacity=".3" /><circle cx={x} cy={y} r="17" fill="#2c7a35" /><circle cx={x - 5} cy={y - 5} r="10" fill="#479c45" /></g>
            ))}
            {VENUES.map((v) => <path key={v.name} d={route(v)} className={`smap-route ${on === v.name ? 'on' : ''}`} stroke={GROUPS[v.group][1]} />)}
            {VENUES.map((v) => (
              <Link key={v.name} to={v.to} className="smap-venue" aria-label={v.name} {...hover(v.name)}>
                <rect x={v.x + 8} y={v.y + 10} width={v.w} height={v.h} rx={v.kind === 'track' ? v.h / 2 : 8} fill="#000" opacity=".35" />
                <g className="smap-lift">
                  <Court {...v} />
                  <rect className="smap-ring" x={v.x - 3} y={v.y - 3} width={v.w + 6} height={v.h + 6} rx="9" stroke={GROUPS[v.group][1]} />
                  <Label x={v.x + v.w / 2} y={v.kind === 'clubhouse' ? v.y + v.h / 2 : v.y + v.h - 20} text={v.name} color={GROUPS[v.group][1]} />
                </g>
              </Link>
            ))}
            <Link to="/" className="smap-hub" aria-label="India Sports Infra home">
              <circle cx={HUB.x + 6} cy={HUB.y + 9} r="92" fill="#000" opacity=".35" />
              <circle cx={HUB.x} cy={HUB.y} r="92" fill="#fff" stroke="#78E83B" strokeWidth="7" />
              <image href="/assets/brand/logo-480.webp" x={HUB.x - 76} y={HUB.y - 29} width="152" height="58" />
            </Link>
          </svg>
        </nav>

        {/* phones: the same courts, stacked */}
        <nav className="smap-list" aria-label="All pages">
          <Link to="/" className="smap-home" aria-label="India Sports Infra home"><img src="/assets/brand/logo-480.webp" alt="" width="240" height="92" /></Link>
          {VENUES.map((v) => (
            <Link key={v.name} to={v.to} style={{ borderColor: GROUPS[v.group][1] }}>
              <svg viewBox="0 0 250 140" aria-hidden="true"><Court kind={v.kind} x={0} y={0} w={250} h={140} /></svg>
              <span>{v.name}</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
