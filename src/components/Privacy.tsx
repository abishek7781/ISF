import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Baby, Building2, ClipboardList, Cookie, History, Hourglass, Lock, Mail, PlugZap, Share2, SlidersHorizontal, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CONTACT } from '../data/content'
import { useI18n } from '../i18n'

export const openCookieChoice = () => window.dispatchEvent(new Event('isf-open-consent'))

// id, title, one-line summary, icon
const SECTIONS = [
  ['who', 'Who we are', 'India Sports Infra decides how your information is used on this website.', Building2],
  ['collect', 'What we collect', 'Your name, number and project details. Usage data only if you agree.', ClipboardList],
  ['use', 'How we use it', 'To call you back, quote and run your project. We never sell it.', Target],
  ['cookies', 'Cookies and storage', 'A few small items in your browser. Analytics is your choice.', Cookie],
  ['services', 'Services we use', 'Zoho, YouTube, Google Maps and WhatsApp.', PlugZap],
  ['sharing', 'Who we share it with', 'Our providers, project team and partners, or where the law requires.', Share2],
  ['retention', 'How long we keep it', 'Only as long as we need it.', Hourglass],
  ['rights', 'Your choices and rights', 'See, correct or delete your information at any time.', SlidersHorizontal],
  ['security', 'Security', 'Reasonable protection, though no system is completely secure.', Lock],
  ['children', 'Children', 'This site is for adults, businesses and institutions.', Baby],
  ['changes', 'Changes to this policy', 'The date at the top shows the latest version.', History],
  ['contact', 'Contact us', 'Email or call us with any question.', Mail],
] as const

function Sec({ id, children }: { id: string; children: ReactNode }) {
  const i = SECTIONS.findIndex((x) => x[0] === id)
  const [, title, short, Icon] = SECTIONS[i]
  return (
    <section id={id} className="pv-sec">
      <div className="pv-rail">
        <div className="pv-side">
          <span className="pv-badge"><Icon size={20} aria-hidden="true" /></span>
          <h2><i>{String(i + 1).padStart(2, '0')}</i>{title}</h2>
          <p className="pv-short"><b>In short</b>{short}</p>
        </div>
      </div>
      <div className="pv-text">{children}</div>
    </section>
  )
}

export default function PrivacyPage() {
  const { t } = useI18n()
  const [active, setActive] = useState<string>(SECTIONS[0][0])
  const jump = useRef<HTMLOListElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const body = useRef<HTMLElement>(null)
  useEffect(() => { document.title = `${t('Privacy Policy')} | India Sports Infra` }, [t])
  // a card stays stuck until the next one lands on it, so each rail runs to the end of the policy
  useEffect(() => {
    const article = body.current
    if (!article) return
    // only on wide screens, where the rail sits beside the text; in one column it would keep growing the page
    const wide = window.matchMedia('(min-width: 901px)')
    const size = () => {
      const end = article.getBoundingClientRect().bottom
      article.querySelectorAll<HTMLElement>('.pv-sec').forEach((sec) => {
        const rail = sec.querySelector<HTMLElement>('.pv-rail')
        if (rail) rail.style.height = wide.matches ? `${end - sec.getBoundingClientRect().top}px` : ''
      })
    }
    const ro = new ResizeObserver(size)
    ro.observe(article)
    return () => ro.disconnect()
  }, [])
  // keep the current chip in view without moving the page
  useEffect(() => {
    const list = jump.current
    const on = list?.querySelector<HTMLElement>('a.on')
    if (list && on) list.scrollTo({ left: on.offsetLeft - list.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' })
  }, [active])
  useEffect(() => {
    const onScroll = () => {
      // menu highlight: the last section to reach the top (the final one at the page end)
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      const current = atEnd ? SECTIONS[SECTIONS.length - 1] : [...SECTIONS].reverse().find(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 220)
      setActive((current ?? SECTIONS[0])[0])
      const r = body.current?.getBoundingClientRect()
      if (r && bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height))})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])
  const email = CONTACT.emails[1]
  const collected: [string, string, string][] = [
    ['Contact details', 'Your name and the WhatsApp phone number you enter in the form.', 'Contact form'],
    ['Project details', 'The type of project (badminton court, cricket turf, pickleball court or other) and any sport you describe.', 'Contact form'],
    ['Call preference', 'The date and time you would like us to call you back.', 'Contact form'],
    ['Conversations', 'What you tell us when you message, call or email us directly, including WhatsApp.', 'Direct contact'],
    ['Design choices', 'Court options you pick in Craft Your Court. These stay in your browser and are not sent to us unless you share them.', 'Court designer'],
    ['Device and usage data', 'Pages viewed and how the contact form is used, collected only if you accept analytics.', 'Analytics (optional)'],
  ]
  const rows: [string, string, string, string][] = [
    ['isf-theme', 'Remembers light or dark mode', 'Essential', 'Until you clear browser data'],
    ['isf-lang', 'Remembers your language', 'Essential', 'Until you clear browser data'],
    ['isf-consent', 'Remembers your cookie choice', 'Essential', 'Until you clear browser data'],
    ['Zoho analytics', 'Measures how the contact form and pages are used', 'Analytics, optional', 'Set by Zoho, only if you allow'],
    ['YouTube', 'Plays embedded videos, may set cookies on play', 'Third party, on play', 'Set by YouTube'],
  ]
  const retention: [string, string][] = [
    ['Enquiries that do not lead to a project', 'Kept for a reasonable period so we can follow up, then deleted or anonymised.'],
    ['Customers and project records', 'Kept for the life of the project and for a reasonable period afterwards for warranty, accounting and legal records.'],
    ['Cookie and storage items', 'Kept in your browser until you clear them or change your choice.'],
  ]

  return (
    <div className="dark-page">
      <section className="pv">
        <div className="container">
          <header className="pv-hero">
            <span className="pv-kicker">{t('Legal')}</span>
            <h1>{t('Privacy Policy')}</h1>
            <p className="pv-lead">This policy explains what personal information India Sports Infra (&ldquo;ISF&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects through this website, why we collect it, who sees it, and the choices you have.</p>
            <div className="pv-meta">
              <span><b>Last updated</b>5 October 2026</span>
              <span><b>Applies to</b>This website</span>
              <span><b>Questions</b><a href={`mailto:${email}`}>{email}</a></span>
            </div>
          </header>

          <nav className="pv-jump" aria-label="On this page">
            <ol ref={jump}>
              {SECTIONS.map(([id, label], i) => (
                <li key={id}><a href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); history.replaceState(null, '', `#${id}`) }}><i>{String(i + 1).padStart(2, '0')}</i>{label}</a></li>
              ))}
            </ol>
            <span className="pv-progress" ref={bar} aria-hidden="true" />
          </nav>

          <article className="pv-body" ref={body}>
              <Sec id="who">
                <p>India Sports Infra is a sports infrastructure company that builds sports flooring, fabrication and lighting for courts, turfs and training facilities. For this website we decide why and how your personal information is used.</p>
                <div className="pv-card">
                  <div><b>Company</b><span>India Sports Infra</span></div>
                  <div><b>Address</b><span>{CONTACT.address.join(', ')}</span></div>
                  <div><b>Email</b><span><a href={`mailto:${email}`}>{email}</a></span></div>
                  <div><b>Phone</b><span><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a></span></div>
                </div>
              </Sec>

              <Sec id="collect">
                <p>We collect information in three ways: what you give us, what you tell us in conversation, and, only if you agree, how you use the site.</p>
                <div className="pv-table pv-t3" role="table" aria-label="Information we collect">
                  <div className="pv-row pv-head" role="row"><span>Information</span><span>Details</span><span>Where from</span></div>
                  {collected.map((r) => <div className="pv-row" role="row" key={r[0]}><span>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span></div>)}
                </div>
                <p className="pv-note">We do not ask for payment details, government identity numbers or passwords on this website, and you should not send them to us through the contact form.</p>
              </Sec>

              <Sec id="use">
                <ul>
                  <li>To call or message you about your court, turf or training facility and to prepare a quote.</li>
                  <li>To manage our enquiries, schedule site visits and follow up on projects.</li>
                  <li>To keep the site working the way you set it up, such as remembering your language and theme.</li>
                  <li>To understand how the site is used and to improve it, but only if you accept analytics.</li>
                  <li>To meet our legal, accounting and record-keeping duties.</li>
                </ul>
                <p>We rely on your consent when you submit the form or accept analytics, and on our legitimate interest in answering enquiries and running our business. <strong>We do not sell your personal information.</strong></p>
              </Sec>

              <Sec id="cookies">
                <p>The site stores a few small items in your browser. Essential items are needed for the site to work the way you set it up. Analytics run only if you choose <em>Accept all</em> in the cookie banner.</p>
                <div className="pv-table pv-t4" role="table" aria-label="Cookies and storage">
                  <div className="pv-row pv-head" role="row"><span>Name</span><span>Purpose</span><span>Type</span><span>Duration</span></div>
                  {rows.map((r) => <div className="pv-row" role="row" key={r[0]}><span>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span><span>{r[3]}</span></div>)}
                </div>
                <p className="pv-action"><button className="pv-btn" onClick={openCookieChoice}>{t('Change my cookie choice')}</button><span>You can also clear these items from your browser settings at any time.</span></p>
              </Sec>

              <Sec id="services">
                <p>We use a small number of trusted services to run the site. Each handles data under its own terms.</p>
                <div className="pv-svc">
                  <div><b>Zoho CRM</b><p>Receives the details you submit in the contact form so our team can respond. Zoho processes this data on our behalf.</p></div>
                  <div><b>Zoho analytics</b><p>Measures how pages and the contact form are used. Runs only if you allow analytics.</p></div>
                  <div><b>YouTube</b><p>Privacy-enhanced embeds play our project and testimonial videos. YouTube may set its own cookies when you press play.</p></div>
                  <div><b>Google Maps</b><p>Shows our office location on the Contact page.</p></div>
                  <div><b>WhatsApp</b><p>Opens a chat with us when you use the WhatsApp button. Anything you send there is handled under WhatsApp&rsquo;s own terms.</p></div>
                </div>
              </Sec>

              <Sec id="sharing">
                <p>We share personal information only where it is needed to run our business or where the law requires it:</p>
                <ul>
                  <li><strong>Service providers</strong> such as the tools listed above, who act on our instructions.</li>
                  <li><strong>Our project team and partners</strong> who need your details to survey, quote or deliver your project.</li>
                  <li><strong>Authorities</strong> when we are legally required to disclose information.</li>
                </ul>
                <p>Some providers may process data outside India. Where that happens we expect them to protect it to a standard consistent with this policy and applicable law.</p>
              </Sec>

              <Sec id="retention">
                <p>We keep personal information only as long as we need it for the purposes above, unless you ask us to delete it sooner.</p>
                <div className="pv-list">
                  {retention.map((r) => <div key={r[0]}><b>{r[0]}</b><span>{r[1]}</span></div>)}
                </div>
              </Sec>

              <Sec id="rights">
                <p>You can ask us at any time to:</p>
                <ul>
                  <li>tell you what personal information we hold about you;</li>
                  <li>correct anything that is wrong or out of date;</li>
                  <li>delete your information, where we are not required to keep it;</li>
                  <li>stop using your information for follow-up calls or messages; and</li>
                  <li>withdraw consent for analytics, using the cookie button above.</li>
                </ul>
                <p>Where applicable law gives you further rights, including under India&rsquo;s Digital Personal Data Protection Act, 2023, we will honour them. To make a request, email <a href={`mailto:${email}`}>{email}</a>. We may need to confirm who you are first, and we aim to reply within a reasonable time.</p>
              </Sec>

              <Sec id="security">
                <p>We take reasonable steps to protect the information you send us, including encrypted connections to this site and limiting access to the people who need it. No method of transmission over the internet or of electronic storage is completely secure, so we cannot guarantee absolute security.</p>
              </Sec>

              <Sec id="children">
                <p>This website is intended for businesses, institutions and adults. We do not knowingly collect information from children. If you believe a child has sent us their details, tell us and we will delete them.</p>
              </Sec>

              <Sec id="changes">
                <p>We may update this policy from time to time, for example when we add a feature or a service changes. The date at the top shows when it was last changed. We encourage you to review it now and then.</p>
              </Sec>

              <Sec id="contact">
                <p>Questions about this policy or about your information? We are happy to help.</p>
                <div className="pv-cta">
                  <div><b>Talk to our team</b><span>Email <a href={`mailto:${email}`}>{email}</a> or call <a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a>.</span></div>
                  <Link to="/contact" className="pv-btn">Contact us</Link>
                </div>
              </Sec>
            </article>
        </div>
      </section>
    </div>
  )
}
