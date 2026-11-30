import {
  Certificate01Icon, Contact01Icon, HelpCircleIcon, Home01Icon, Image01Icon,
  Layers01Icon, LockIcon, PackageIcon, PaintBoardIcon, UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import BranchedMenu, { type BranchedMenuItem } from './BranchedMenu'

const GROUPS: BranchedMenuItem[] = [
  {
    label: 'Explore the site', icon: Layers01Icon, children: [
      { label: 'Home', value: '/', note: 'Our work, services and proof in one place.', icon: Home01Icon },
      { label: 'Products', value: '/products', note: 'Flooring systems for courts and sports venues.', icon: PackageIcon },
      { label: 'Portfolio', value: '/portfolio', note: 'A closer look at completed projects.', icon: Image01Icon },
      { label: 'About', value: '/about', note: 'The people and thinking behind ISF.', icon: UserGroupIcon },
    ],
  },
  {
    label: 'Plan your project', icon: PaintBoardIcon, children: [
      { label: 'Court designer', value: '/designer', note: 'Explore a court layout before you build.', icon: PaintBoardIcon },
      { label: 'Contact', value: '/contact', note: 'Request a callback, quote or site visit.', icon: Contact01Icon },
      { label: 'Certifications', value: '/about#certifications', note: 'See approvals, tests and completion proof.', icon: Certificate01Icon },
      { label: 'Our services', value: '/#services', note: 'From design and subfloors to handover.', icon: Layers01Icon },
    ],
  },
  {
    label: 'Helpful information', icon: HelpCircleIcon, children: [
      { label: 'FAQ', value: '/#faq', note: 'Answers to common project questions.', icon: HelpCircleIcon },
      { label: 'Privacy policy', value: '/privacy', note: 'How we handle information and consent.', icon: LockIcon },
    ],
  },
]

export default function Sitemap() {
  const navigate = useNavigate()
  return (
    <section className="sitemap-page">
      <div className="container sitemap-wrap">
        <div className="sitemap-layout">
          <div className="sitemap-intro">
          <div>
            <span>Site index</span>
            <h1>Sitemap</h1>
          </div>
            <p>Browse every page, service and useful resource across India Sports Infra.</p>
            <div className="sitemap-footnote"><span>Can’t find what you need?</span><Link to="/contact">Talk to our team <span aria-hidden="true">↗</span></Link></div>
          </div>
          <BranchedMenu
            items={GROUPS}
            defaultOpen={[0, 1, 2]}
            defaultActive="/"
            onSelect={value => navigate(value)}
            color="var(--sitemap-ink)"
            accentColor="var(--sitemap-accent)"
            lineColor="var(--sitemap-line)"
          />
        </div>
      </div>
    </section>
  )
}
