import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

type SitemapItem = { label: string; to: string; note: string }
type SitemapGroup = { label: string; items: SitemapItem[] }

const GROUPS: SitemapGroup[] = [
  {
    label: 'Explore the site', items: [
      { label: 'Home', to: '/', note: 'Our work, services and proof in one place.' },
      { label: 'Products', to: '/products', note: 'Flooring systems for courts and sports venues.' },
      { label: 'Portfolio', to: '/portfolio', note: 'A closer look at completed projects.' },
      { label: 'About', to: '/about', note: 'The people and thinking behind ISF.' },
    ],
  },
  {
    label: 'Plan your project', items: [
      { label: 'Court designer', to: '/designer', note: 'Explore a court layout before you build.' },
      { label: 'Contact', to: '/contact', note: 'Request a callback, quote or site visit.' },
      { label: 'Certifications', to: '/about#certifications', note: 'See approvals, tests and completion proof.' },
      { label: 'Our services', to: '/#services', note: 'From design and subfloors to handover.' },
    ],
  },
  {
    label: 'Helpful information', items: [
      { label: 'FAQ', to: '/#faq', note: 'Answers to common project questions.' },
      { label: 'Privacy policy', to: '/privacy', note: 'How we handle information and consent.' },
    ],
  },
]

export default function Sitemap() {
  return (
    <section className="sitemap-page">
      <div className="container sitemap-wrap">
        <div className="sitemap-intro">
          <div>
            <span>Site index</span>
            <h1>Sitemap</h1>
          </div>
          <p>Browse every page, service and useful resource across India Sports Infra.</p>
        </div>

        <div className="sitemap-grid">
          {GROUPS.map(({ label, items }, groupIndex) => (
            <section className="sitemap-group" key={label}>
              <div className="sitemap-group-head"><span>{String(groupIndex + 1).padStart(2, '0')}</span><h2>{label}</h2></div>
              <ul className="sitemap-links">
                {items.map((item) => (
                  <li key={item.label}><Link className="sitemap-link" to={item.to}>
                    <span><strong>{item.label}</strong><small>{item.note}</small></span><ArrowUpRight size={16} />
                  </Link></li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="sitemap-footnote"><span>Can’t find what you need?</span><Link to="/contact">Talk to our team <ArrowUpRight size={15} /></Link></div>
      </div>
    </section>
  )
}
