import { ArrowUpRight, BadgeCheck, BookOpen, Compass, FileText, Layers3, PhoneCall } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CONTACT } from '../data/content'
import { useI18n } from '../i18n'

type SitemapItem = { label: string; to: string; note: string }
type SitemapGroup = { label: string; icon: typeof Compass; items: SitemapItem[] }

const GROUPS: SitemapGroup[] = [
  {
    label: 'Explore the site', icon: Compass, items: [
      { label: 'Home', to: '/', note: 'Our work, services and proof in one place.' },
      { label: 'Products', to: '/products', note: 'Flooring systems for courts and sports venues.' },
      { label: 'Portfolio', to: '/portfolio', note: 'A closer look at completed projects.' },
      { label: 'About', to: '/about', note: 'The people and thinking behind ISF.' },
    ],
  },
  {
    label: 'Plan your project', icon: Layers3, items: [
      { label: 'Court designer', to: '/designer', note: 'Explore a court layout before you build.' },
      { label: 'Contact', to: '/contact', note: 'Request a callback, quote or site visit.' },
      { label: 'Certifications', to: '/about#certifications', note: 'See approvals, tests and completion proof.' },
      { label: 'Our services', to: '/#services', note: 'From design and subfloors to handover.' },
    ],
  },
  {
    label: 'Helpful information', icon: BookOpen, items: [
      { label: 'FAQ', to: '/#faq', note: 'Answers to common project questions.' },
      { label: 'Privacy policy', to: '/privacy', note: 'How we handle information and consent.' },
    ],
  },
]

export default function Sitemap() {
  const { t } = useI18n()
  return (
    <section className="sitemap-page">
      <div className="sitemap-orb sitemap-orb-a" aria-hidden="true" />
      <div className="sitemap-orb sitemap-orb-b" aria-hidden="true" />
      <div className="container sitemap-wrap">
        <div className="sitemap-hero">
          <div className="sitemap-kicker"><BadgeCheck size={16} /> {t('India Sports Infra')} <span /></div>
          <h1>Find your way<br /><em>to better play.</em></h1>
          <p>Explore our sports flooring, completed venues, certifications and project support. Everything is arranged here in one simple map.</p>
          <div className="sitemap-hero-actions">
            <Link className="sitemap-primary" to="/contact">Start a project <ArrowUpRight size={17} /></Link>
            <a className="sitemap-phone" href={`tel:${CONTACT.phone}`}><PhoneCall size={16} /> {CONTACT.phone}</a>
          </div>
        </div>

        <div className="sitemap-grid">
          {GROUPS.map(({ label, icon: Icon, items }) => (
            <section className="sitemap-group" key={label}>
              <div className="sitemap-group-head"><span><Icon size={18} /></span><h2>{label}</h2></div>
              <div className="sitemap-links">
                {items.map((item) => (
                  <Link className="sitemap-link" to={item.to} key={item.label}>
                    <span><strong>{item.label}</strong><small>{item.note}</small></span><ArrowUpRight size={17} />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="sitemap-footnote"><FileText size={17} /><span>Need a quick answer? <Link to="/contact">Talk to our team</Link> and we’ll point you to the right place.</span></div>
      </div>
    </section>
  )
}
