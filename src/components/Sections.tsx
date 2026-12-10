import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, ShieldCheck, Check, ChevronLeft, ChevronRight, ChevronsRight, Mail, MapPin, MessageCircle, Phone, Play, Plus, Send, User, Trophy, Clock, X, CalendarDays, Radio, Layers, UsersRound } from 'lucide-react'
import {
  A, CAPABILITIES, CERTS, CONTACT, FAQS, GALLERY, NAV, ZOHO, PORTFOLIO, TESTIMONIALS, VIDEOS,
} from '../data/content'
import { Link, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n'
import { postLead } from '../lib/zoho'
import { getPrefs, openCookieSettings, useConsent } from '../lib/consent'
import { useLightTheme } from '../lib/theme'
import { Facebook, Instagram, Linkedin, Youtube } from './Brand'
import CallDatePicker, { iso } from './CallDatePicker'
import { Counter, Reveal } from './ui'
const ProjectGlobe = lazy(() => import('./ProjectGlobe'))
const Beams = lazy(() => import('./Beams'))
const DomeGallery = lazy(() => import('./DomeGallery'))
const FolderFloat = lazy(() => import('./FolderFloat'))

export function Head({ num, label, title, aside }: { num?: string; label: string; title: string; aside?: string }) {
  const { t } = useI18n()
  return (
    <Reveal className="head">
      <div className="head-label">{num && <span>{num}</span>}{t(label)}</div>
      <div className="head-main">
        <h2>{t(title)}</h2>
        {aside && <p>{t(aside)}</p>}
      </div>
    </Reveal>
  )
}

const ABOUT_FACTS: [number, string, string][] = [[2017, '', 'Founded in Chennai'], [1, '\u00a0Lakh+', 'Court infrastructure'], [10000, '+', 'Players on ISF floors'], [2, '', 'Offices, India and China']]
const DOME_IMAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(number => ({
  src: A(`founder/gallery/img${number}.webp`),
  alt: `Founders gallery photo ${number}`,
}))
const PRINCIPLES = [
  ['Absorb shock', 'A professional player spends 15 hours a week on court. The floor has to protect knees and joints through every jump and lunge.'],
  ['Hold grip', 'An anti-slip surface lets players change direction with confidence, rally after rally.'],
  ['Stay consistent', 'Built to take intense daily use and play the same way for years, with easy maintenance.'],
]

const JOURNEY_PATH = 'M0 290 C140 290 200 140 330 150 C470 162 470 272 600 250 C720 230 760 90 860 110 C930 124 960 76 1000 54'
const JOURNEY: { t: number; kind: 'start' | 'photo' | 'node'; up?: boolean; img?: string; icon?: 'medal' | 'flag' | 'globe'; label?: string; title?: string; note?: string }[] = [
  { t: 0.05, kind: 'start', label: '2017', title: 'Founded in Chennai', note: 'A workshop making solid wooden sports floors.' },
  { t: 0.2, kind: 'photo', img: 'sports/badminton4.jpg' },
  { t: 0.33, kind: 'photo', img: 'sports/squash.webp' },
  { t: 0.45, kind: 'photo', img: 'sports/tennis.webp' },
  { t: 0.62, kind: 'node', icon: 'medal', title: 'Olympic standards', note: 'Built on technical insights from Paris Olympic facilities.' },
  { t: 0.77, kind: 'node', icon: 'flag', up: true, title: 'National level', note: 'Courts for academies, leagues and national-level players.' },
  { t: 0.95, kind: 'node', icon: 'globe', title: 'International level', note: 'Projects delivered in China, the USA and Thailand.' },
]

function RingsLogo() {
  const r = [['#0081C8', 22, 22], ['#000', 50, 22], ['#EE334E', 78, 22], ['#FCB131', 36, 36], ['#00A651', 64, 36]] as const
  return (
    <svg viewBox="0 0 100 58" aria-hidden="true">
      {r.map(([c, x, y]) => <circle key={c} cx={x} cy={y} r="12" fill="none" stroke={c} strokeWidth="3.6" />)}
    </svg>
  )
}

function GlobeImage() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="gl-o" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#6fc3ff" /><stop offset=".6" stopColor="#1e6fd0" /><stop offset="1" stopColor="#0a3a86" /></radialGradient>
        <radialGradient id="gl-h" cx=".3" cy=".25" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <clipPath id="gl-c"><circle cx="50" cy="50" r="46" /></clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill="url(#gl-o)" />
      <g clipPath="url(#gl-c)" fill="#78E83B">
        <path d="M10 28C18 22 28 24 30 32C32 40 26 46 28 54C30 62 24 68 18 64C12 58 8 40 10 28Z" />
        <path d="M44 22C48 17 58 18 62 23C60 28 52 31 44 29Z" />
        <path d="M44 38C50 35 58 38 60 45C62 54 58 64 54 72C50 80 44 77 42 68C40 59 38 46 44 38Z" />
        <path d="M62 24C70 19 84 22 90 31C92 40 84 44 76 42C74 50 70 58 66 52C66 47 64 44 62 39C60 33 59 28 62 24Z" />
        <path d="M74 56C80 54 86 58 84 64C80 68 74 64 74 56Z" />
      </g>
      <g clipPath="url(#gl-c)" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth=".8">
        <ellipse cx="50" cy="50" rx="46" ry="16" /><ellipse cx="50" cy="50" rx="18" ry="46" /><path d="M4 50H96M50 4V96" />
      </g>
      <circle cx="50" cy="50" r="46" fill="url(#gl-h)" />
      <circle cx="50" cy="50" r="46" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2" />
    </svg>
  )
}

function Journey() {
  const { t } = useI18n()
  const path = useRef<SVGPathElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [pts, setPts] = useState<{ x: number; y: number }[] | null>(null)
  const [ribbon, setRibbon] = useState({ main: '', echo: '' })
  const [seen, setSeen] = useState(false)
  useLayoutEffect(() => {
    const el = path.current
    if (!el) return
    const len = el.getTotalLength()
    setPts(JOURNEY.map((j) => { const p = el.getPointAtLength(len * j.t); return { x: p.x / 10, y: (p.y / 340) * 100 } }))
    const N = 140
    const P = Array.from({ length: N + 1 }, (_, i) => el.getPointAtLength((len * i) / N))
    const build = (maxW: number, off: number) => {
      const top: string[] = []
      const bot: string[] = []
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)]
        const b = P[Math.min(N, i + 1)]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const l = Math.hypot(dx, dy) || 1
        const nx = -dy / l
        const ny = dx / l
        const w = maxW * Math.pow(Math.sin(Math.PI * (i / N)), 0.85) + 0.6
        top.push(`${(p.x + nx * (w + off)).toFixed(1)} ${(p.y + ny * (w + off)).toFixed(1)}`)
        bot.push(`${(p.x - nx * (w - off)).toFixed(1)} ${(p.y - ny * (w - off)).toFixed(1)}`)
      })
      return `M${top.join('L')}L${bot.reverse().join('L')}Z`
    }
    setRibbon({ main: build(10.5, 0), echo: build(3, 19) })
  }, [])
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const icon = (k?: string) => k === 'medal' ? <RingsLogo /> : k === 'globe' ? <GlobeImage /> : <img src={A('flags/in.svg')} alt="" />
  return (
    <section id="story" className="ab-story">
      <div className="container">
        <div className="st3">
          <Reveal className="st3-c">
            <span className="st3-num" aria-hidden="true">2017</span>
            <div className="st3-in">
              <span className="st3-rule" aria-hidden="true" />
              <h3>{t('Where we started')}</h3>
              <p>{t('India Sports Infra began in 2017 manufacturing solid wooden sports flooring and importing badminton court mats for Chennai, then expanded across South India and into a wider range of flooring products.')}</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="st3-c st3-now">
            <span className="st3-num" aria-hidden="true">{t('Today')}</span>
            <div className="st3-in">
              <span className="st3-rule" aria-hidden="true" />
              <h3>{t('What we build today')}</h3>
              <p>{t('Our ISF Sports Floor system of prefinished solid wood is now the core of the business, alongside subfloor systems, BWF-approved synthetic courts and turnkey construction customised to local climate.')}</p>
            </div>
          </Reveal>
        </div>
        <div className={`jp-stage ${seen ? 'in' : ''}`} ref={stage}>
          <svg className="jp-svg" viewBox="0 0 1000 340" aria-hidden="true">
            <defs>
              <linearGradient id="jp-g" x1="0" x2="1"><stop className="jp-s1" offset="0" stopColor="#9aa7bf" /><stop className="jp-s2" offset=".5" stopColor="#78E83B" /><stop className="jp-s3" offset="1" stopColor="#3564AE" /></linearGradient>
              <clipPath id="jp-clip"><rect className="jp-reveal" x="0" y="-40" height="420" /></clipPath>
              <filter id="jp-glow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <path ref={path} d={JOURNEY_PATH} className="jp-base" />
            <g clipPath="url(#jp-clip)">
              <path d={ribbon.echo} className="jp-echo" />
              <path d={ribbon.main} className="jp-ribbon" filter="url(#jp-glow)" />
              <path d={JOURNEY_PATH} className="jp-road" />
            </g>
            
          </svg>
          {pts && JOURNEY.map((j, i) => (
            <div key={i} className={`jp-item ${j.kind} ${j.up ? 'up' : ''} ${i === JOURNEY.length - 1 ? 'last' : ''} ${i === 0 ? 'first' : ''}`} style={{ left: `${pts[i].x}%`, top: `${pts[i].y}%`, ['--i' as string]: i }}>
              {j.kind === 'photo' && <span className="jp-photo"><img src={A(j.img!)} alt="" width="800" height="600" loading="lazy" /></span>}
              {j.kind === 'start' && <span className="jp-badge start">{j.label}</span>}
              {j.kind === 'node' && <span className={`jp-badge ${j.icon === 'flag' ? '' : 'logo'}`}>{icon(j.icon)}</span>}
              {j.kind !== 'photo' && <span className="jp-cap"><strong>{t(j.title!)}</strong><small>{t(j.note!)}</small></span>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function About() {
  const { t } = useI18n()
  const [galleryImage, setGalleryImage] = useState<(typeof DOME_IMAGES)[number] | null>(null)
  const galleryPreview = useRef<HTMLDialogElement>(null)
  const galleryTrigger = useRef<HTMLElement | null>(null)
  const galleryStage = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const dialog = galleryPreview.current
    const stage = galleryStage.current
    if (!galleryImage || !dialog || !stage) return

    const bounds = stage.getBoundingClientRect()
    const top = Math.max(0, bounds.top)
    const bottom = Math.min(window.innerHeight, bounds.bottom)
    const centerY = bottom > top ? (top + bottom) / 2 : window.innerHeight / 2
    const size = Math.min(440, bounds.width - 32, Math.max(160, bottom - top - 40), window.innerHeight - 32)
    dialog.style.setProperty('--preview-y', `${Math.max(size / 2 + 16, Math.min(centerY, window.innerHeight - size / 2 - 16))}px`)
    dialog.style.setProperty('--preview-size', `${size}px`)
    dialog.showModal()

    const tile = galleryTrigger.current?.getBoundingClientRect()
    const photo = dialog.querySelector('img')
    if (!tile || !photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const destination = photo.getBoundingClientRect()
    const x = tile.left + tile.width / 2 - (destination.left + destination.width / 2)
    const y = tile.top + tile.height / 2 - (destination.top + destination.height / 2)
    photo.animate([
      { transform: `translate(${x}px, ${y}px) scale(${Math.max(.08, tile.width / size)}, ${Math.max(.08, tile.height / size)})`, opacity: .75 },
      { transform: 'none', opacity: 1 },
    ], { duration: 360, easing: 'cubic-bezier(.2,.75,.25,1)' })
  }, [galleryImage])

  function closeGalleryPreview() {
    setGalleryImage(null)
    galleryTrigger.current?.focus({ preventScroll: true })
  }

  const lightTheme = useLightTheme()
  const wrap = useRef<HTMLDivElement>(null)
  return (
    <div className="about-dark" ref={wrap}>
      <section id="about" className="ab-hero ab2">
        <div className="about-cubes" aria-hidden="true">
          <Suspense fallback={null}><Beams className="holo-bg" color={lightTheme ? '#3564AE' : '#C7D7EC'} backgroundColor={lightTheme ? '#EEF3F9' : '#07152C'} beamWidth={150} rotation={28} speed={0.8} glow={0.55} lightMode={lightTheme} opacity={lightTheme ? 0.55 : 0.88} /></Suspense>
        </div>
        <svg className="ab2-rings" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none">
            {[110, 190, 270, 350, 430].map((r, i) => <circle key={r} cx="740" cy="400" r={r} pathLength="1" style={{ ['--d' as string]: `${i * 0.35}s` }} />)}
            <line x1="740" y1="-40" x2="740" y2="840" pathLength="1" style={{ ['--d' as string]: '1.6s' }} />
            <line x1="200" y1="400" x2="1280" y2="400" pathLength="1" style={{ ['--d' as string]: '1.9s' }} />
          </g>
        </svg>
        <span className="ab2-year" aria-hidden="true">2017</span>
        <div className="container ab-hero-grid">
          <Reveal>
            <span className="ab2-kicker"><i /> {t('About India Sports Infra')}</span>
            <h2 className="ab-title">
              {t('Building the infrastructure India plays on,')}{' '}
              <em className="ab-hero-waterline">
                {t('since 2017.')}
                <svg className="ab-waterline-defs" width="0" height="0" aria-hidden="true">
                  <defs>
                    <clipPath id="ab-hero-water-clip" clipPathUnits="objectBoundingBox">
                      <path d="M-.5 .52 C-.42 .47 -.33 .47 -.25 .52 S-.08 .57 0 .52 S.17 .47 .25 .52 S.42 .57 .5 .52 S.67 .47 .75 .52 S.92 .57 1 .52 S1.17 .47 1.25 .52 S1.42 .57 1.5 .52 V1 H-.5 Z" />
                    </clipPath>
                  </defs>
                </svg>
                <span aria-hidden="true">{t('since 2017.')}</span>
              </em>
            </h2>
            <p className="ab-lead">{t('From one workshop in Chennai making solid wooden sports floors to a team that builds complete venues for more than a dozen sports.')}</p>
            <div className="ab2-cta">
              <Link to="/contact" className="ab2-b1"><span>{t('Talk to our team')}</span><i><ArrowRight size={17} /></i></Link>
              <a className="ab2-b2" href="#story" onClick={(e) => { e.preventDefault(); document.querySelector('.ab-story')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}><span>{t('Where we started')}</span><i><ChevronDown size={16} /></i></a>
            </div>
          </Reveal>
          <div className="ab2-logo" aria-hidden="true">
            <img className="ab2-m" src={A('brand/logo-m.svg')} alt="" />
            <span className="ab2-shadow" />
          </div>
        </div>
      </section>

      <section className="ab-facts">
        <div className="container">
          <dl className="ab-fact-row">
            {ABOUT_FACTS.map(([v, suf, l], i) => (
              <Reveal key={l} delay={i * 0.08} className="ab-fact"><dt>{v === 2017 ? v : <Counter to={v} suffix={suf} />}</dt><dd>{t(l)}</dd></Reveal>
            ))}
          </dl>
        </div>
      </section>

      <Journey />

      <section className="fx-founder" aria-labelledby="fx-founder-name">
        <div className="fx-art" aria-hidden="true"><span>Manendra</span><i /><b /></div>
        <img className="fx-man" src={A('founder/founder-cutout.webp')} alt={t('Manendra, founder of India Sports Infra')} loading="lazy" width="1087" height="1446" />
        <Reveal className="fx-text">
          <p className="fx-role">{t('Founder & CEO, India Sports Infra')}</p>
          <h2 id="fx-founder-name">Manendra <span className="fx-nick">Mani</span></h2>
          <blockquote>{t('Elevating the standards of sports infrastructure, execution and athlete development in India.')}</blockquote>
          <p>{t('Before flooring, Manendra worked on the courts themselves. He managed venue operations at the BWF World Championships and the Thomas & Uber Cup, and was Total Event Organizer for Setup of the Tamil Nadu Badminton League, working closely with players such as Lin Dan, P.V. Sindhu and Kidambi Srikanth.')}</p>
          <p>{t('From a humble background and without a big name behind him, Manendra started India Sports Infra in Chennai in 2017. He failed, learned and kept building, until the company was delivering BWF-certified badminton courts made in India.')}</p>
          <p>{t('Today he leads the team that has delivered 1 Lakh+ court infrastructure, with the same belief he started with: players deserve floors that protect them.')}</p>
          <ul>
            {([['Events', 'BWF World Championships and the Thomas & Uber Cup', CalendarDays], ['Broadcast', 'Venues made ready with Star Sports and DD Sports', Radio], ['Infrastructure', 'BWF-certified flooring for Indian conditions', Layers], ['Administration', 'Secretary, Chennai District Pickleball Association', UsersRound]] as const).map(([h, b, Icon]) => (
              <li key={h}><Icon size={20} aria-hidden="true" /><div><b>{t(h)}</b><span>{t(b)}</span></div></li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="ab-principles" id="dome-gallery" aria-labelledby="dome-gallery-title">
        <Reveal className="container dome-section-heading">
          <h2 className="ab-h2" id="dome-gallery-title">{t("Founder's")} <span>{t('Gallery')}</span></h2>
        </Reveal>
        <div className="about-dome-gallery" ref={galleryStage}>
          <Suspense fallback={null}><DomeGallery
            images={DOME_IMAGES}
            fit={1.67}
            zoom={1.06}
            autoRotate={!galleryImage}
            minRadius={600}
            maxVerticalRotationDeg={0}
            dragSensitivity={10}
            segments={34}
            dragDampening={2}
            grayscale={false}
            imageBorderRadius="24px"
            overlayBlurColor="transparent"
            onSelectImage={(image, trigger) => {
              galleryTrigger.current = trigger
              setGalleryImage(image)
            }}
          /></Suspense>
        </div>
        <dialog
          ref={galleryPreview}
          className="dome-project-preview"
          aria-label={galleryImage ? t(galleryImage.alt) : t("Founder's Gallery")}
          onClose={closeGalleryPreview}
          onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}
        >
          {galleryImage && <img src={galleryImage.src} alt={t(galleryImage.alt)} />}
        </dialog>
      </section>

      <section className="ab-vision">
        <div className="container ab-vision-grid">
          <Reveal>
            <span className="ab-kicker">{t('Our vision')}</span>
            <blockquote>{t('To give every player ')}<em>{t('the best playing experience')}</em>{t(', on floors and arenas scientifically designed to minimise injury.')}</blockquote>
            <Link to="/contact" className="vis-btn"><span className="vis-t">{t('Talk to our team')}</span><span className="vis-a"><ArrowRight size={18} /></span></Link>
          </Reveal>
          <div className="ab-vision-folder">
            <Suspense fallback={null}><FolderFloat
              label={t('Our vision')}
              sublabel={t('On and off the court')}
              items={[t('Player safety'), t('Better play'), t('Court design'), t('Sports flooring')]}
              alwaysOpen
              closeOnSelect={false}
              folderColor="color-mix(in srgb, #78E83B 83%, black)"
              frontColor="#78E83B"
              labelColor="#111827"
              itemColor={lightTheme ? '#18181b' : '#fff'}
              itemTextColor={lightTheme ? '#fff' : '#18181b'}
              width={200}
              spread={128}
            /></Suspense>
          </div>
        </div>
      </section>
    </div>
  )
}

const LANES: { img: string; label: string; desc: string; to: string; pos?: string }[] = [
  { img: 'sports/badminton4.jpg', label: 'Badminton', desc: 'BWF-approved sprung maple floor for competition and training halls.', to: 'flooring' },
  { img: 'products/pickleball.webp', label: 'Pickleball', desc: 'Court surfaces and markings made for pickleball play.', to: 'flooring', pos: '80% 100%' },
  { img: 'sports/tt2.webp', label: 'Floodlights', desc: 'LED lighting installed, wired and commissioned on site.', to: 'lighting' },
  { img: 'products/basketball.webp', label: 'Basketball', desc: 'Shock-absorbing flooring for indoor and outdoor basketball.', to: 'flooring', pos: '78% 50%' },
]

export function Products() {
  const { t } = useI18n()
  const lightTheme = useLightTheme()
  const [act, setAct] = useState<number | null>(null)
  const pgRef = useRef<HTMLElement>(null)
  // phones: when a product row scrolls into view, nudge it left and back to show it can be swiped
  useEffect(() => {
    if (!window.matchMedia('(max-width: 680px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const grids = pgRef.current?.querySelectorAll<HTMLElement>('.pg-grid')
    if (!grids?.length) return
    const timers: number[] = []
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      const g = e.target as HTMLElement
      g.classList.remove('nudge')
      void g.offsetWidth
      g.classList.add('nudge')
      timers.push(window.setTimeout(() => g.classList.remove('nudge'), 2700))
    }), { threshold: 0.5 })
    grids.forEach((g) => io.observe(g))
    return () => { io.disconnect(); timers.forEach(clearTimeout) }
  }, [])
  const heading = t('Everything a sports venue needs, from the floor up.').split(' ')
  return (
    <>
    <section className="ph2">
      <div className="ph2-mosaic" aria-hidden="true">
        <Suspense fallback={null}><Beams className="holo-bg" color={lightTheme ? '#3564AE' : '#7FA5E6'} backgroundColor={lightTheme ? '#EEF3F9' : '#07152C'} beamWidth={145} rotation={30} speed={0.85} glow={0.6} lightMode={lightTheme} opacity={lightTheme ? 0.55 : 0.9} /></Suspense>
      </div>
      <div className="ph2-in">
        <div className="ph2-copy">
          <span className="ph2-eyebrow"><i /> ISF {t('Product guide')}</span>
          <h2>{heading.map((w, i) => <span key={i} className={heading.length > 1 && i >= heading.length - (heading.length > 4 ? 4 : 1) ? 'out' : ''}>{w} </span>)}</h2>
          <p>{t('Sports flooring, fabrication and lighting, supplied and installed by our own team.')}</p>
          <ul className="ph2-doors">
            {CAPABILITIES.map((c) => (
              <li key={c.key}>
                <a href={`#${c.key}`} onClick={(e) => { e.preventDefault(); document.getElementById(c.key)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
                  <strong>{t(c.title)}</strong>
                  <small aria-label={`${c.items.length} ${t('Products')}`}>{c.items.length}</small>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="ph2-art">
          <div className={`ph2-strips ${act !== null ? 'has' : ''}`} onMouseLeave={() => setAct(null)}>
            {LANES.map((l, i) => (
              <button key={l.label} type="button" className={`sp ${act === i ? 'on' : ''}`} style={{ ['--h' as string]: `${58 + i * 12}%` }} onMouseEnter={() => setAct(i)} onFocus={() => setAct(i)} onBlur={() => setAct(null)} onClick={() => (act === i ? document.getElementById(l.to)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) : setAct(i))} aria-label={t(l.label)}>
                <img src={A(l.img)} alt="" width="800" height="600" loading={i ? 'lazy' : undefined} style={l.pos ? { objectPosition: l.pos } : undefined} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
    <section id="products" className="pg" ref={pgRef}>
      <div className="container">
        {CAPABILITIES.map((c, i) => (
          <div key={c.key} id={c.key} className="pg-group">
            <div className="pg-head">
              <span className="pg-n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{t(c.title)}</h3>
              <p>{t(c.text)}</p>
            </div>
            <div className="pg-grid">
              {c.items.map((p) => (
                <Link key={p.name} to="/contact" className="pg-card">
                  <span className="pg-img">{p.image ? <img src={A(p.image)} alt="" width="800" height="600" loading="lazy" /> : <img className="ph" src={A('brand/logo-mark.png')} alt="" width="56" height="56" />}</span>
                  <strong>{t(p.name)}</strong>
                  <span className="pg-tx">{p.text ? t(p.text) : null}</span>
                  <em>{t('Learn more')} <ArrowUpRight size={15} /></em>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
    </>
  )
}

const PLACES = [
  { name: 'Chennai, India', role: 'Head office', flag: 'in', flagName: 'India', note: 'Manikandan Nagar, Kundrathur. Where every ISF project is planned and managed.', origin: true },
  { name: 'Andaman & Nicobar Islands', role: 'Projects', flag: 'in', flagName: 'India', note: 'Sports infrastructure projects delivered in the Andaman and Nicobar Islands, India.' },
  { name: 'Baoding, China', role: 'Sourcing office', flag: 'cn', flagName: 'China', fromChina: true, note: 'Hebei Province. Our office in China.' },
  { name: 'United States', role: 'Projects', flag: 'us', flagName: 'the United States', fromChina: true, note: 'Sports infrastructure projects delivered in the USA.' },
  { name: 'Thailand', role: 'Projects', flag: 'th', flagName: 'Thailand', fromChina: true, note: 'Sports infrastructure projects delivered in Thailand.' },
]

const SPORT_IMG: Record<string, string> = {
  'Badminton courts': 'sports/badminton4.jpg', 'Turf courts': 'sports/tt1.webp', 'Tennis courts': 'sports/tennis.webp',
  'Squash courts': 'sports/squash.webp', 'Skating rinks': 'sports/skating.webp', 'Gym projects': 'sports/hyrox.webp',
}

export function Reach() {
  const { t } = useI18n()
  return (
    <section className="section reach-sec">
        <div className="container">
          <div className="reach-head">
            <div className="reach-title">
              <span className="reach-kicker">{t('Global footprint')}</span>
              <h2>{t('Where we')} <em>{t('have worked.')}</em></h2>
              <p>{t('Built in Chennai. Delivered wherever sport takes us.')}</p>
              <p className="reach-india">{t('From Kanniyakumari to Jammu & Kashmir, we have built across India.')}</p>
            </div>
            <dl className="reach-stats">
              <div><dt>5</dt><dd>{t('Locations')}</dd></div>
              <div><dt>4</dt><dd>{t('Countries')}</dd></div>
              <div><dt>2</dt><dd>{t('Offices')}</dd></div>
            </dl>
          </div>
          <Suspense fallback={null}><ProjectGlobe /></Suspense>
          <div className="tickets">
            {PLACES.map((pl, i) => (
              <Reveal key={pl.name} delay={(i % 3) * 0.07} className={`ticket ${pl.origin ? 'origin' : ''}`}>
                <div className="ticket-main">
                  <span className="ticket-tag">{t(pl.role)}</span>
                  <img className="flag" src={A(`flags/${pl.flag}.svg`)} alt={`Flag of ${pl.flagName}`} />
                  <h3>{t(pl.name)}</h3>
                  <p>{t(pl.note)}</p>
                </div>
                <div className="ticket-stub">
                  <small>{t(pl.origin ? 'Origin' : 'From')}</small>
                  <strong>{pl.fromChina ? 'CHN' : 'MAA'}</strong>
                  <span>{t(pl.fromChina ? 'China' : 'Chennai')}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
  )
}

export function Certifications() {
  const { t } = useI18n()
  const [sel, setSel] = useState<number | null>(null)
  const certTrigger = useRef<HTMLButtonElement | null>(null)
  const n = CERTS.length
  const go = (d: number) => setSel((i) => (i === null ? i : (i + d + n) % n))
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  // Drag, or swipe sideways on a trackpad, to roll through the certificates.
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef({ x: 0, down: false, moved: false })
  const roll = (d: number) => setActive((i) => (i + d + n) % n)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let sum = 0, last = 0
    const wheel = (e: WheelEvent) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
      // Up and down scrolling is left to the page.
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return
      e.preventDefault()
      sum += dx
      if (Math.abs(sum) < 40 || e.timeStamp - last < 220) return
      roll(Math.sign(sum)); sum = 0; last = e.timeStamp
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [n])
  useEffect(() => {
    if (sel !== null || hovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tick = window.setInterval(() => { if (!document.hidden) setActive(i => (i + 1) % n) }, 3200)
    return () => clearInterval(tick)
  }, [sel, hovered, n])
  useEffect(() => {
    if (sel === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSel(null)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('.cert-lb')
        const controls = dialog?.querySelectorAll<HTMLButtonElement>('button')
        if (!dialog || !controls?.length) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [sel])
  return (
    <section id="certifications" className="section">
      <div className="container">
        <div className="cert-head cert-intro">
          <span className="cert-kicker"><ShieldCheck size={16} /> {t('Certification')} <span className="cert-intro-count">{String(n).padStart(2, '0')} {t('documents')}</span></span>
          <h2><span>{t('Built for play.')}</span><em>{t('Backed by proof.')}</em></h2>
          <p>{t('Explore our BWF equipment approvals, laboratory test reports and project completion certificates. Select a document to view it.')}</p>
        </div>
      </div>
      <div
        ref={stage} className="proof-stage" role="group" aria-label={t('Certification')}
        onPointerEnter={() => setHovered(true)} onPointerLeave={() => { setHovered(false); drag.current.down = false }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, down: true, moved: false } }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d.down) return
          const dx = e.clientX - d.x
          if (Math.abs(dx) < 70) return
          roll(dx < 0 ? 1 : -1); d.x = e.clientX; d.moved = true
        }}
        onPointerUp={() => { drag.current.down = false }}
        onPointerCancel={() => { drag.current.down = false }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') roll(1); if (e.key === 'ArrowLeft') roll(-1) }}
        onDragStart={(e) => e.preventDefault()}
      >
          {CERTS.map((c, i) => {
            let offset = (i - active + n) % n
            if (offset > n / 2) offset -= n
            const a = Math.abs(offset)
            // A soft arc: each step outwards sits lower and tilts further.
            const place = (step: number, drop: number) => a === 0 ? 'scale(1.06)' : `translateX(${offset * step}px) translateY(${drop * (4 + a * a)}px) rotate(${offset * 4.5}deg) scale(.74)`
            return (
              <button key={c.title} className={`proof-card ${offset === 0 ? 'center' : ''}`} style={{ ['--t' as string]: place(165, 7), ['--tm' as string]: place(48, 4), ['--dim' as string]: a === 0 ? 1 : .8 - a * .08, ['--depth' as string]: 4 - a }} onClick={(e) => { if (drag.current.moved) { drag.current.moved = false; return } if (offset === 0) { certTrigger.current = e.currentTarget; setSel(i) } else setActive(i) }} aria-label={t(c.title)} aria-current={offset === 0 ? 'true' : undefined} tabIndex={a <= 2 ? 0 : -1}>
                <span className="cert-paper"><img src={A(c.image)} alt="" width="800" height="1000" loading="lazy" draggable={false} /></span>
                <span className="cert-name">{t(c.title)}</span>
              </button>
            )
          })}
      </div>
      {createPortal(<AnimatePresence onExitComplete={() => { certTrigger.current?.focus({ preventScroll: true }); certTrigger.current = null }}>
        {sel !== null && (
          <motion.div className="lightbox cert-lb" role="dialog" aria-modal="true" aria-label={t(CERTS[sel].title)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSel(null)}>
            <button className="lb-close" aria-label="Close" autoFocus><X size={22} /></button>
            <button className="lb-arrow prev" aria-label="Previous document" onClick={(e) => { e.stopPropagation(); go(-1) }}><ChevronLeft size={24} /></button>
            <figure className="cert-fig" onClick={(e) => e.stopPropagation()}>
              <img key={sel} src={A(CERTS[sel].image.replace('certificates/', 'certificates/large/'))} onError={(e) => { e.currentTarget.src = A(CERTS[sel].image) }} alt={t(CERTS[sel].title)} />
              <figcaption>{t(CERTS[sel].title)} <span>{sel + 1} / {n}</span></figcaption>
            </figure>
            <button className="lb-arrow next" aria-label="Next document" onClick={(e) => { e.stopPropagation(); go(1) }}><ChevronRight size={24} /></button>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </section>
  )
}

export function Videos() {
  const { t } = useI18n()
  const { media } = useConsent()
  const [cur, setCur] = useState(0)
  const [playing, setPlaying] = useState(false)
  const v = VIDEOS[cur]
  const next = (cur + 1) % VIDEOS.length
  const pick = (i: number) => { setCur(i); setPlaying(true) }
  return (
    <section id="videos" className="section dark vd">
      <div className="container vd-grid">
        <div className="vd-copy">
          <span className="vd-kicker">{t('Video')}</span>
          <h2>{t('On court with our clients.')}</h2>
          <p>{t('Project walkthroughs and testimonials from academies that play on ISF floors.')}</p>
          <ol className="vd-list">
            {VIDEOS.map((x, i) => (
              <li key={x.id}>
                <button className={i === cur ? 'on' : ''} onClick={() => pick(i)} aria-current={i === cur}>
                  <span className="vd-n">{i + 1}</span>
                  <span><b>{t(x.title)}</b><small>{t(x.by)}</small></span>
                </button>
              </li>
            ))}
          </ol>
          <a className="link light" href={CONTACT.social.YouTube} target="_blank" rel="noreferrer">{t('More on our YouTube channel')} <ArrowUpRight size={16} /></a>
        </div>
        <div className="vd-stage">
          <div className="vd-frame">
            {!media ? (
              <div className="media-off"><p>{t('Videos need the Embedded media cookies.')}</p><button type="button" onClick={openCookieSettings}>{t('Change cookie settings')}</button></div>
            ) : playing ? (
              <iframe key={v.id} src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : (
              <button onClick={() => setPlaying(true)} aria-label={`Play video: ${v.title}`}>
                <img src={`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`} alt="" onError={(e) => { e.currentTarget.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` }} />
                <span className="play big"><Play size={26} fill="currentColor" /></span>
              </button>
            )}
          </div>
          {media && <button className="vd-next" onClick={() => pick(next)} aria-label={`${t('Up next')}: ${VIDEOS[next].title}`}>
            <img src={`https://i.ytimg.com/vi/${VIDEOS[next].id}/mqdefault.jpg`} alt="" loading="lazy" />
            <span><small>{t('Up next')}</small><b>{t(VIDEOS[next].title)}</b></span>
          </button>}
        </div>
      </div>
    </section>
  )
}

const initials = (n: string) => n.split(' ').map((w) => w[0]).slice(0, 2).join('')

export function Testimonials() {
  const { t } = useI18n()
  const n = TESTIMONIALS.length
  const gridRef = useRef<HTMLDivElement>(null)
  const paused = useRef(false)
  const drag = useRef<{ x: number; left: number } | null>(null)
  const words = t('What players and clients say.').split(' ')
  // Slides one card along, wrapping round at either end.
  const shift = (amount: number) => {
    const el = gridRef.current
    const card = el?.querySelector<HTMLElement>('.tm-cell')
    if (!el || !card) return
    const max = el.scrollWidth - el.clientWidth
    if (amount > 0 && el.scrollLeft >= max - 4) el.scrollTo({ left: 0, behavior: 'smooth' })
    else if (amount < 0 && el.scrollLeft <= 4) el.scrollTo({ left: max, behavior: 'smooth' })
    else el.scrollBy({ left: amount * (card.offsetWidth + parseFloat(getComputedStyle(el).columnGap)), behavior: 'smooth' })
  }
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => { if (!paused.current && !document.hidden) shift(1) }, 4200)
    return () => window.clearInterval(timer)
  }, [])
  // Touch screens swipe natively; this adds the same with a mouse.
  const endDrag = () => { drag.current = null; gridRef.current?.classList.remove('dragging') }
  return (
    <section id="testimonials" className="section tm-sec tm-redesign">
      <div className="container">
        <div className="tm-head">
          <div className="tm-title">
            <span className="tm-kicker"><i /> {t('Testimonials')}</span>
            <h2>{words.map((w, i) => (i >= words.length - 2 ? <em key={i}>{w} </em> : <span key={i}>{w} </span>))}</h2>
            <p>{t('Real feedback from players, coaches and sports facility clients.')}</p>
          </div>
          <div className="tm-sum" aria-label={`${n} ${t('Voices')}`}>
            <div className="tm-avs" aria-hidden="true">
              {TESTIMONIALS.map((x, i) => <span key={x.name} className={x.role === 'Client' ? 'c' : ''} style={{ zIndex: n - i }}>{initials(x.name)}</span>)}
            </div>
            <div className="tm-tot"><strong>{n}</strong><span>{t('Voices')}</span></div>
            <div className="tm-nav"><button type="button" onClick={() => shift(-1)} aria-label={t('Previous')}>&lsaquo;</button><button type="button" onClick={() => shift(1)} aria-label={t('Next')}>&rsaquo;</button></div>
          </div>
        </div>
        <div className="tm-grid" ref={gridRef} tabIndex={0}
          onPointerEnter={() => { paused.current = true }}
          onPointerLeave={() => { paused.current = false; endDrag() }}
          onFocus={() => { paused.current = true }}
          onBlur={() => { paused.current = false }}
          onTouchStart={() => { paused.current = true }}
          onTouchEnd={() => { paused.current = false }}
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') return; drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft }; e.currentTarget.classList.add('dragging') }}
          onPointerMove={(e) => { if (drag.current) e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x) }}
          onPointerUp={endDrag}>
          {TESTIMONIALS.map((x, i) => (
            <div key={x.name} className="tm-cell">
              <figure className={`tm-card ${i % 3 === 1 ? 'alt' : ''}`}>
                <span className="tm-mark" aria-hidden="true">&ldquo;</span>
                <blockquote>{t(x.quote)}</blockquote>
                <figcaption className="who"><span className="ini">{initials(x.name)}</span><span><strong>{x.name}</strong><small>{t(x.role)}</small></span></figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Network({ clients, partners }: { clients: string[]; partners: string[] }) {
  const { t } = useI18n()
  const row = (logos: string[], label: string, reverse = false) => (
    <div className="net-row">
      <span className="net-tag">{t(label)}</span>
      <div className="net-mq">
        <div className={`net-track ${reverse ? 'rev' : ''}`}>
          {[...logos, ...logos, ...(logos.length < 12 ? [...logos, ...logos] : [])].map((c, k) => (
            <img key={k} src={A(c)} alt="" loading="lazy" />
          ))}
        </div>
      </div>
    </div>
  )
  return (
    <section className="network">
      <div className="container net-top">
        <Reveal>
          <div className="head-label">{t('Clients and partners')}</div>
          <h2>{t('The names behind our courts.')}</h2>
        </Reveal>
        <div className="net-stat"><strong>{clients.length}+</strong><span>{t('Clients featured')}</span></div>
        <div className="net-stat"><strong>{partners.length}</strong><span>{t('Partners')}</span></div>
      </div>
      {row(partners, 'Partners', true)}
      {row(clients, 'Clients')}
    </section>
  )
}

export function FAQ() {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(0)
  const [all, setAll] = useState(false)
  const shown = all ? FAQS : FAQS.slice(0, 4)
  return (
    <section id="faq" className="section tint">
      <div className="container faq-grid">
        <div className="faq-side">
          <div className="head-label">{t('FAQ')}</div>
          <h2>{t('Common questions.')}</h2>
          <div className="help">
            <strong>{t('Still have a question?')}</strong>
            <p>{t('Speak to our sports infrastructure team on the toll-free line.')}</p>
            <a className="btn btn-primary" href="tel:18004190106"><Phone size={16} /> {t('Call')} 1800 4190 106</a>
          </div>
        </div>
        <div className="faq">
          {shown.map((f, k) => (
            <div key={f.q} className={`faq-item ${open === k ? 'open' : ''}`}>
              <button onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}>
                <span><span className="faq-n">{String(k + 1).padStart(2, '0')}</span>{t(f.q)}</span>
                <span className="pm"><Plus size={16} /></span>
              </button>
              <div className="faq-a"><div><p>{t(f.a)}</p></div></div>
            </div>
          ))}
          {FAQS.length > 4 && (
            <button className="faq-more" onClick={() => setAll(!all)} aria-expanded={all}>
              {all ? t('See less') : t('See more')} <ChevronDown size={16} className={all ? 'up' : ''} />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

function toZohoTime(value: string) {
  const [h, m] = value.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return { hour: String(h12).padStart(2, '0'), minute: String(m).padStart(2, '0'), ampm }
}

/** Phone digits typed in Tamil, Hindi, Arabic-Indic and other numerals are sent as plain 0-9 digits. */
export const asciiDigits = (v: string) => v.replace(/\p{Nd}/gu, (d) => {
  let cp = d.codePointAt(0)!
  if (cp >= 48 && cp <= 57) return d
  let start = cp
  while (/\p{Nd}/u.test(String.fromCodePoint(start - 1))) start--
  return String((cp - start) % 10)
})

export const COUNTRY_CODES = [['+91', 'India'], ['+1', 'USA / Canada'], ['+44', 'UK'], ['+971', 'UAE'], ['+966', 'Saudi Arabia'], ['+974', 'Qatar'], ['+65', 'Singapore'], ['+60', 'Malaysia'], ['+66', 'Thailand'], ['+86', 'China'], ['+94', 'Sri Lanka'], ['+977', 'Nepal'], ['+61', 'Australia']]
const TIME_SLOTS = Array.from({ length: 15 }, (_, i) => { const mins = 600 + i * 30; return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}` })
const slotLabel = (v: string) => { const [h, m] = v.split(':').map(Number); return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }

/** Thank-you notice that drops out of the top of the screen like a phone's dynamic island, then tucks away again. */
function Island({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 6500)
    return () => clearTimeout(id)
  }, [onDone])
  return createPortal(
    <div className="island" role="status" onClick={onDone}>
      <div className="island-in"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 8" /></svg></i><span>{message}</span></div>
    </div>,
    document.body,
  )
}

export function ContactForm() {
  const { t, lang } = useI18n()
  const [params] = useSearchParams()
  const asked = params.get('project') || ''
  const [project, setProject] = useState(ZOHO.projectTypes.includes(asked) ? asked : '')
  const [code, setCode] = useState('+91')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [optIn, setOptIn] = useState(false)
  const [problem, setProblem] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const todayIso = iso(new Date())
  const nowMins = new Date().getHours() * 60 + new Date().getMinutes()

  useEffect(() => {
    // Zoho's form analytics script is only loaded once the visitor has allowed Analytics.
    const load = () => {
      if (document.getElementById('wf_anal')) return
      const s = document.createElement('script')
      s.id = 'wf_anal'
      s.src = ZOHO.analytics
      s.async = true
      document.body.appendChild(s)
    }
    if (getPrefs().analytics) load()
    const on = () => { if (getPrefs().analytics) load() }
    window.addEventListener('isf-consent', on)
    return () => window.removeEventListener('isf-consent', on)
  }, [])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    if (!date) { setProblem(t('Please choose a date for the call. Sundays are closed.')); return }
    if (!time) { setProblem(t('Please choose a time between 10:00 AM and 5:00 PM.')); return }
    setProblem('')
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>
    const [y, mo, day] = date.split('-')
    const tz = toZohoTime(time)
    const digits = asciiDigits(d.phone).replace(/\D/g, '').replace(/^0+/, '')
    const fields: Record<string, string> = {
      'Last Name': d.name.trim(),
      Phone: `${code}${digits}`,
      LEADCF4: d.project,
      LEADCF5: d.project === 'Other' ? d.other.trim() : d.project,
      LEADCF118: `${day}/${mo}/${y}`,
      LEADCF118hour: tz.hour,
      LEADCF118minute: tz.minute,
      LEADCF118ampm: tz.ampm,
      ...(optIn ? { LEADCF65: 'on' } : {}),
    }
    setStatus('sending')
    try {
      await postLead(fields)
      const when = new Date(Number(y), Number(mo) - 1, Number(day)).toLocaleDateString(lang === 'en' ? 'en-IN' : lang, { weekday: 'long', day: 'numeric', month: 'long' })
      setMessage(`${t('Thank you. We will call you on')} ${when}, ${tz.hour}:${tz.minute} ${tz.ampm}.`)
      setStatus('done')
      form.reset()
      setProject(''); setDate(''); setTime(''); setCode('+91'); setOptIn(false)
    } catch {
      setStatus('error')
    }
  }
  return (
  <form className="cform" onSubmit={submit} noValidate>
      <h3>{t('Get in Touch')}</h3>
      <p className="cform-sub">{t('Hear from the experts in sports infrastructure. Calls are made Monday to Saturday, 10:00 AM to 5:00 PM.')}</p>
      <label className="field"><i className="fi"><User size={17} /></i><span className="sr">{t('Full name')}</span><input name="name" required maxLength={80} autoComplete="name" placeholder={t('Full Name')} /></label>
      <div className="field phone-field">
        <span className="sr">{t('WhatsApp number')}</span>
        <select aria-label="Country code" value={code} onChange={(e) => setCode(e.target.value)}>
          {COUNTRY_CODES.map(([c, n]) => <option key={c + n} value={c}>{c} {n}</option>)}
        </select>
        <input name="phone" required maxLength={15} inputMode="tel" autoComplete="tel-national" pattern="[\p{Nd} ]{6,15}" title="Enter your number without the country code, digits only" placeholder={t('WhatsApp No.')} />
      </div>
      <label className="field"><i className="fi"><Trophy size={17} /></i><span className="sr">{t('Project type')}</span>
        <select name="project" required value={project} onChange={(e) => setProject(e.target.value)}>
          <option value="" disabled>{t('Project Type')}</option>
          {ZOHO.projectTypes.map((o) => <option key={o} value={o}>{t(o)}</option>)}
        </select>
      </label>
      {project === 'Other' && (
        <label className="field"><i className="fi"><Trophy size={17} /></i><span className="sr">{t('Other sport')}</span><input name="other" required maxLength={255} placeholder={t('Specify the sport (e.g. Squash, Running track)')} /></label>
      )}
      <div className="row">
        <div className="field"><span className="sr">{t('Preferred date')}</span><CallDatePicker value={date} onChange={(v) => { setDate(v); setTime('') }} /></div>
        <label className="field"><i className="fi"><Clock size={17} /></i><span className="sr">{t('Preferred time')}</span>
          <select value={time} onChange={(e) => setTime(e.target.value)} aria-label="Preferred time between 10:00 AM and 5:00 PM">
            <option value="" disabled>{t('Preferred Time')}</option>
            {TIME_SLOTS.map((v) => {
              const [h, m] = v.split(':').map(Number)
              const past = date === todayIso && h * 60 + m <= nowMins
              return <option key={v} value={v} disabled={past}>{slotLabel(v)}</option>
            })}
          </select>
        </label>
      </div>
      <label className="opt-in"><input type="checkbox" name="optin" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} /><span>{t('I agree to receive WhatsApp updates')}</span></label>
      <button className="send-btn" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? t('Sending...') : t('Send Message')} <Send size={16} className="send-ico" />
      </button>
      <p className="ct-note">{t('Calls are made Monday to Saturday. Sundays are closed.')}</p>
      {problem && <p className="err" role="alert">{problem}</p>}
      {status === 'done' && <Island message={message} onDone={() => setStatus('idle')} />}
      {status === 'error' && <p className="err" role="alert">{t('Something went wrong. Please call us on')} {CONTACT.phone} {t('or try again.')}</p>}
    </form>
  )
}

export function Contact() {
  const { t } = useI18n()
  const lightTheme = useLightTheme()
  const { media } = useConsent()
  const channels = [
    { icon: Phone, label: t('Phone Number'), value: CONTACT.phone, href: `tel:${CONTACT.tel}` },
    { icon: MessageCircle, label: 'WhatsApp', value: '+91 8793001900', href: `https://api.whatsapp.com/send?phone=${CONTACT.whatsapp}` },
    { icon: Mail, label: t('Email Address'), value: CONTACT.emails[1], href: `mailto:${CONTACT.emails[1]}` },
  ]
  return (
    <>
      <section id="contact" className="section contact-sec">
        <div className="c-bg" aria-hidden="true"><Suspense fallback={null}><Beams className="contact-holo" color={lightTheme ? '#3564AE' : '#9EBBE8'} backgroundColor={lightTheme ? '#EEF3F9' : '#07152C'} beamWidth={125} rotation={26} speed={0.7} glow={0.5} lightMode={lightTheme} opacity={lightTheme ? 0.4 : 0.46} /></Suspense><i className="c-wall" /><i className="c-floor" /></div>
        <div className="container contact-grid">
          <div className="contact-side">
            <span className="c-kicker"><ChevronsRight size={16} /> {t('Contact')}</span>
            <h2>{(() => { const w = t('Contact with us').split(' '); return w.map((x, i) => (w.length > 1 && i >= w.length - 2 ? <span key={i} className="out">{x} </span> : <span key={i}>{x} </span>)) })()}</h2>
            <p className="lead">{t('Tell us about your court, turf or training facility. Our team will call you back at a time that suits you with a plan and a quote.')}</p>
            <ul className="channels">
              {channels.map((c) => (
                <li key={c.label}>
                  <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                    <span className="ch-ico"><c.icon size={26} strokeWidth={1.6} /></span>
                    <span className="ch-txt"><strong>{c.label}</strong><em>{c.value}</em></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <ContactForm />
        </div>
      </section>

      <section className="section tint visit-sec">
        <div className="container">
          <Head label="Offices" title="Visit us." />
          <div className="visit">
            <div className="visit-map">
              {media ? (
                <iframe title="India Sports Infra on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                  src="https://www.google.com/maps?q=India+Sports+Floorings+Kundrathur+Chennai&output=embed" />
              ) : (
                <div className="media-off"><p>{t('The map needs the Embedded media cookies.')}</p><button type="button" onClick={openCookieSettings}>{t('Change cookie settings')}</button><a href={CONTACT.map} target="_blank" rel="noreferrer">{t('Open in Maps')}</a></div>
              )}
            </div>
            <div className="visit-side">
              <div className="visit-card">
                <span className="visit-code" aria-hidden="true">MAA</span>
                <small>{t('Head office')}</small>
                <h3>{t('Chennai, India')}</h3>
                <p>{CONTACT.address.join(', ')}</p>
                <div className="visit-act">
                  <a className="btn btn-primary" href={CONTACT.map} target="_blank" rel="noreferrer">{t('Get directions')} <ArrowUpRight size={16} /></a>
                  <a className="visit-call" href={`tel:${CONTACT.tel}`}><Phone size={16} /> {CONTACT.phone}</a>
                </div>
              </div>
              <div className="visit-alt">
                <img src={A('brand/logo-mark.png')} alt="" className="visit-mark" />
                <small>{t('Sourcing office')}</small>
                <h3>{t('Baoding, China')}</h3>
                <p>{CONTACT.overseas}</p>
                <div className="visit-mail">
                  {CONTACT.emails.map((m) => <a key={m} href={`mailto:${m}`}><Mail size={15} /> {m}</a>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export function Footer() {
  const { t } = useI18n()
  const soc = { Facebook, YouTube: Youtube, Instagram, LinkedIn: Linkedin } as const
  return (
    <footer className="footer">
      <div className="foot-m">
        <div className="foot-m-tag"><i />{t('Chennai, India')} · 2017</div>
        <div className="foot-m-word" aria-label="India Sports Infra"><span className="r1"><span className="in">INDIA</span><span>SPORTS</span></span><span className="g">INFRA</span></div>
        <div className="foot-m-row">
          <div className="foot-m-soc">
            {(Object.keys(soc) as (keyof typeof soc)[]).map((k) => {
              const I = soc[k]
              return <a key={k} href={CONTACT.social[k]} target="_blank" rel="noreferrer" aria-label={k}><I size={18} /></a>
            })}
          </div>
          <button type="button" className="foot-m-top" aria-label={t('Back to top')} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={18} /></button>
        </div>
        <nav className="foot-m-nav" aria-label="Footer">
          {NAV.map(([l, h]) => <Link key={h} to={h}>{t(l)}</Link>)}
        </nav>
        <div className="foot-m-info">
          <div><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a><small>{t('Chennai, India')}</small></div>
          <div className="r"><span>© 2026</span><Link to="/sitemap">Sitemap</Link><Link to="/privacy">{t('Privacy Policy')}</Link></div>
        </div>
      </div>
      <div className="container foot-desk">
        <div className="foot-grid">
          <div className="foot-brand">
            <img src={A('brand/logo-dark-480.webp')} alt="India Sports Infra" width="480" height="183" loading="lazy" />
            <div className="foot-soc">
              {(Object.keys(soc) as (keyof typeof soc)[]).map((k) => {
                const I = soc[k]
                return <a key={k} data-net={k} href={CONTACT.social[k]} target="_blank" rel="noreferrer" aria-label={k} title={k}><I size={20} /></a>
              })}
            </div>
          </div>
          <nav aria-label="Footer">
            <h4>{t('Company')}</h4>
            <ul>{NAV.map(([l, h]) => <li key={h}><Link to={h}>{t(l)}</Link></li>)}</ul>
          </nav>
          <div>
            <h4>{t('Contact')}</h4>
            <ul>
              <li><span className="fl">{t('Phone')}</span><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a></li>
              <li><span className="fl">WhatsApp</span><a href={`https://api.whatsapp.com/send?phone=${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">+91 8793001900</a></li>
              <li><span className="fl">{t('Email')}</span><a href={`mailto:${CONTACT.emails[1]}`}>{CONTACT.emails[1]}</a></li>
            </ul>
          </div>
          <div>
            <h4>{t('Offices')}</h4>
            <ul>
              <li><span className="fl">{t('Chennai, India')}</span><a href={CONTACT.map} target="_blank" rel="noreferrer">{CONTACT.address.join(', ')}</a></li>
              <li><span className="fl">{t('Baoding, China')}</span><span>{CONTACT.overseas}</span></li>
            </ul>
          </div>
        </div>

        <div className="foot-bottom">
          <span>{t('© 2026 India Sports Infra. All rights reserved.')} <Link className="foot-priv" to="/sitemap">Sitemap</Link> <Link className="foot-priv" to="/privacy">{t('Privacy Policy')}</Link></span>
          <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>{t('Back to top')} <ArrowUp size={15} /></button>
        </div>
      </div>
    </footer>
  )
}

export function FloatingActions() {
  // the WhatsApp button steps aside while the footer is on screen, so it never covers the footer text
  const [hide, setHide] = useState(false)
  useEffect(() => {
    const el = document.querySelector('footer.footer')
    if (!el) return
    const io = new IntersectionObserver(([e]) => setHide(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <a className={`wa-fab ${hide ? 'wa-hide' : ''}`} href={`https://api.whatsapp.com/send?phone=${CONTACT.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" tabIndex={hide ? -1 : 0}>
      <span className="wa-dot"><svg viewBox="0 0 32 32" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.19 1.6 6.01L4 29l8.12-1.57a12 12 0 0 0 3.92.66C22.68 28.09 28 22.69 28 16.05 28 9.4 22.68 3 16.04 3Zm0 22.03c-1.2 0-2.37-.32-3.4-.93l-.5-.29-4.82.93.95-4.7-.32-.52a9.9 9.9 0 0 1-1.52-5.27c0-5.5 4.48-9.98 9.99-9.98 5.5 0 9.98 4.48 9.98 9.98 0 5.5-4.48 9.78-9.98 9.78Zm5.47-7.46c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.41-1.49-.89-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg></span>
      <span className="wa-text" aria-hidden="true">Chat on WhatsApp</span>
    </a>
  )
}
