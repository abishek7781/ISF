import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarDays, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { A, CONTACT, COUNTRIES } from '../data/content'
import { useI18n } from '../i18n'
import { useConsent } from '../lib/consent'

export default function Hero() {
  const { lang, t } = useI18n()
  const [playing, setPlaying] = useState(false)
  // The showreel starts loading just after the page itself has finished, so it never competes with the first paint.
  const [video, setVideo] = useState(false)
  const { media } = useConsent()
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    if (!media || window.matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)').matches || nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType || '')) return
    let t = 0
    const go = () => { t = window.setTimeout(() => setVideo(true), 5000) }
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => { clearTimeout(t); window.removeEventListener('load', go) }
  }, [media])
  useEffect(() => {
    let timer = 0
    const on = (e: MessageEvent) => {
      if (typeof e.data !== 'string' || !e.origin.includes('youtube')) return
      try {
        const d = JSON.parse(e.data)
        if (d.event === 'infoDelivery' && d.info?.playerState === 1) timer = window.setTimeout(() => setPlaying(true), 3500)
      } catch { /* ignore non-JSON messages */ }
    }
    window.addEventListener('message', on)
    return () => { window.removeEventListener('message', on); clearTimeout(timer) }
  }, [])

  return (
    <section id="home" className="hero">
      <div className="hero-media" aria-hidden="true">
        <picture>
          <source media="(max-width: 680px)" srcSet={`${A('backgrounds/badminton-hero-480.webp')} 480w, ${A('backgrounds/badminton-hero-640.webp')} 640w`} sizes="100vw" />
          <img src={A('backgrounds/badminton-hero-1100.webp')} srcSet={`${A('backgrounds/badminton-hero-640.webp')} 640w, ${A('backgrounds/badminton-hero-1100.webp')} 1100w, ${A('backgrounds/badminton-hero.webp')} 1536w`} sizes="100vw" width="1536" height="1024" alt="" decoding="async" fetchPriority="high" />
        </picture>
        {video && media && <iframe title="ISF showreel" tabIndex={-1} className={playing ? 'on' : ''}
          onLoad={(e) => e.currentTarget.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*')}
          src="https://www.youtube-nocookie.com/embed/QskICZm-AD0?autoplay=1&mute=1&loop=1&playlist=QskICZm-AD0&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&fs=0&iv_load_policy=3&cc_load_policy=0&enablejsapi=1"
          allow="autoplay; encrypted-media" />}
        <div className="hero-shade" />
      </div>
      <div className="hero-bwf" aria-label="BWF approved flooring"><img className="hero-bwf-logo" src={A('brand/bwf-logo.png')} alt="BWF" /><span>BWF<br /><small>Approved Flooring</small></span></div>

      <div className="container hero-in">
        <p className="hero-kicker fade" style={{ animationDelay: '.1s' }}>
          {t('India Sports Infra, Chennai — since 2017')}
        </p>
        <h1>
          {[
            <>{t('Get your players')}</>,
            <>{lang === 'en' && 'a '}<em>{lang === 'en' ? <><span className="hero-green">great sports</span> <span className="hero-arena">arena</span></> : t('great sports arena')}</em>.</>,
          ].map((line, k) => (
            <span className="line" key={k}>
              <span style={{ animationDelay: `${0.2 + k * 0.12}s` }}>{line}</span>
            </span>
          ))}
        </h1>
        <div className="hero-bottom rise" style={{ animationDelay: '.6s' }}>
          <p>India’s first B2C company focused exclusively on sports infrastructure,<br />building better spaces for athletes and communities.</p>
          <div className="hero-cta">
            <Link to="/contact" className="visit-btn"><span className="vb-ico"><CalendarDays size={17} /></span><span className="vb-label">{t('Request a site visit')}</span><span className="vb-ico"><ArrowUpRight size={20} /></span></Link>
            <Link to="/portfolio" className="work-btn"><Play size={16} fill="currentColor" />{t('View our work')}</Link>
          </div>
        </div>
      </div>

      <div className="hero-bar fade" style={{ animationDelay: '.9s' }}>
        <div className="container hero-bar-in">
          <div className="hb-stat"><strong>700+</strong><span>{t('Court infrastructure')}</span></div>
          <div className="hb-stat"><strong>1 Lakh+</strong><span>{t('Players on ISF floors')}</span></div>
          <div className="hb-stat hide-sm"><strong>BWF</strong><span>{t('Approved systems')}</span></div>
          <div className="hb-places hide-sm">
            <span className="hb-label">{t('Projects in')}</span>
            <ul>
              {COUNTRIES.map(([name, flag]) => (
                <li key={name}><img src={A(`flags/${flag}.svg`)} alt="" width="18" height="18" />{t(name)}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
