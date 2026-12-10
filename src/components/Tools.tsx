import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Download, Ruler } from 'lucide-react'
import { A, CONTACT, ZOHO } from '../data/content'
import { useI18n } from '../i18n'
import { postLead } from '../lib/zoho'
import { COUNTRY_CODES, asciiDigits } from './Sections'
import { Reveal } from './ui'

/* ------------------------------ Brochure download ------------------------------ */
const BROCHURE = A('documents/ISF-brochure-2026.pdf')

/* Real pages from the PDF, fanned like a hand of cards. */
const FAN = [[3, -2], [4, -1], [1, 0], [7, 1], [8, 2]]

export function Brochure() {
  const { t } = useI18n()
  const words = t('Take our brochure with you.').split(' ')
  const [code, setCode] = useState('+91')
  const [status, setStatus] = useState<'idle' | 'sending' | 'ready' | 'missing' | 'error'>('idle')
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>
    const fields: Record<string, string> = {
      'Last Name': d.name.trim(),
      Phone: `${code}${asciiDigits(d.phone).replace(/\D/g, '').replace(/^0+/, '')}`,
      LEADCF4: ZOHO.brochureType,
      LEADCF5: 'Brochure download',
      'Lead Source': 'Web Download',
    }
    setStatus('sending')
    try {
      await postLead(fields)
      const head = await fetch(BROCHURE, { method: 'HEAD' }).catch(() => null)
      if (head && head.ok && (head.headers.get('Content-Type') || '').includes('pdf')) {
        setStatus('ready')
        const a = document.createElement('a')
        a.href = BROCHURE; a.download = 'ISF-brochure-2026.pdf'
        document.body.appendChild(a); a.click(); a.remove()
      } else setStatus('missing')
      form.reset()
    } catch {
      setStatus('error')
    }
  }
  return (
    <section className="section bx-sec" id="brochure">
      <div className="container">
        <Reveal className="bx">
          <div className="bx-fan" aria-hidden="true">
            {FAN.map(([page, i]) => <img key={page} src={A(`brochure/p${page}.webp`)} alt="" width="620" height="877" loading="lazy" style={{ ['--i' as string]: i, zIndex: 5 - Math.abs(i) }} />)}
          </div>
          <div className="bx-main">
            <h2>{words.length > 2 ? <>{words.slice(0, -2).join(' ')} <em>{words.slice(-2).join(' ')}</em></> : t('Take our brochure with you.')}</h2>
            <p className="bx-sub">{t('Flooring systems, technical data, outdoor surfaces, turf and our BWF approval certificates, in one PDF.')}</p>
          <form className="bx-form" onSubmit={submit} noValidate>
            <input name="name" required maxLength={80} autoComplete="name" placeholder={t('Full Name')} aria-label={t('Full name')} />
            <div className="bx-phone">
              <select aria-label="Country code" value={code} onChange={(e) => setCode(e.target.value)}>
                {COUNTRY_CODES.map(([c, nme]) => <option key={c + nme} value={c}>{c} {nme}</option>)}
              </select>
              <input name="phone" required maxLength={15} inputMode="tel" autoComplete="tel-national" pattern="[\p{Nd} ]{6,15}" placeholder={t('WhatsApp No.')} aria-label={t('WhatsApp number')} />
            </div>
            <button className="btn btn-primary bx-dl" type="submit" disabled={status === 'sending'}>{status === 'sending' ? t('Sending...') : t('Download brochure')} <Download size={16} /></button>
            {status === 'ready' && <p className="ok" role="status"><Check size={16} /> {t('Thank you. Your download has started.')}</p>}
            {status === 'missing' && <p className="ok" role="status"><Check size={16} /> {t('Thank you. Our team will send the brochure to your WhatsApp shortly.')}</p>}
            {status === 'error' && <p className="err" role="alert">{t('Something went wrong. Please try again.')}</p>}
          </form>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------ Page not found ------------------------------ */
export function NotFound() {
  const { t } = useI18n()
  return (
    <section className="nf">
      <div className="container nf-in">
        <span className="nf-oops" aria-hidden="true">Oops!</span>
        <h1>{t('This page does not exist.')}</h1>
        <p>{t('The link may be broken, or the page has moved.')}</p>
        <Link className="btn btn-primary" to="/">{t('Take me home')}</Link>
        <span className="nf-code">404</span>
      </div>
    </section>
  )
}
