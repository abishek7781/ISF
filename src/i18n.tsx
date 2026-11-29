import { COOKIE_STR } from './langs/cookie'
import { FOUNDER_STR } from './langs/founder'
import { DESIGNER_STR } from './langs/designer'
import { CERTIFICATION_STR } from './langs/certification'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'zh' | 'th' | 'hi' | 'ta' | 'te' | 'ml' | 'ms'
export const LANGS: { code: Lang; short: string; name: string; flag: string }[] = [
  { code: 'en', short: 'EN', name: 'English', flag: 'gb' },
  { code: 'zh', short: '中文', name: '中文', flag: 'cn' },
  { code: 'th', short: 'ไทย', name: 'ไทย', flag: 'th' },
  { code: 'hi', short: 'HI', name: 'हिन्दी', flag: 'in' },
  { code: 'ta', short: 'TA', name: 'தமிழ்', flag: 'in' },
  { code: 'te', short: 'TE', name: 'తెలుగు', flag: 'in' },
  { code: 'ml', short: 'ML', name: 'മലയാളം', flag: 'in' },
  { code: 'ms', short: 'BM', name: 'Bahasa Melayu', flag: 'my' },
]

// Dictionaries are keyed by the English text. Anything not listed falls back to English.
/** Dictionaries are keyed by the English text and loaded on demand, so a visitor only downloads the language they use. */
const LOADERS: Record<Exclude<Lang, 'en'>, () => Promise<Record<string, string>>> = {
  zh: () => import('./langs/zh').then((m) => ({ ...DESIGNER_STR.zh, ...m.ZH, ...COOKIE_STR.zh, ...FOUNDER_STR.zh, ...CERTIFICATION_STR.zh })),
  th: () => import('./langs/th').then((m) => ({ ...DESIGNER_STR.th, ...m.TH, ...COOKIE_STR.th, ...FOUNDER_STR.th, ...CERTIFICATION_STR.th })),
  hi: () => import('./langs/hi').then((m) => ({ ...DESIGNER_STR.hi, ...m.HI, ...COOKIE_STR.hi, ...FOUNDER_STR.hi, ...CERTIFICATION_STR.hi })),
  ta: () => import('./langs/ta').then((m) => ({ ...DESIGNER_STR.ta, ...m.TA, ...COOKIE_STR.ta, ...FOUNDER_STR.ta, ...CERTIFICATION_STR.ta })),
  te: () => import('./langs/te').then((m) => ({ ...DESIGNER_STR.te, ...m.TE, ...COOKIE_STR.te, ...FOUNDER_STR.te, ...CERTIFICATION_STR.te })),
  ml: () => import('./langs/ml').then((m) => ({ ...DESIGNER_STR.ml, ...m.ML, ...COOKIE_STR.ml, ...FOUNDER_STR.ml, ...CERTIFICATION_STR.ml })),
  ms: () => import('./langs/ms').then((m) => ({ ...DESIGNER_STR.ms, ...m.MS, ...COOKIE_STR.ms, ...FOUNDER_STR.ms, ...CERTIFICATION_STR.ms })),
}
// Indian-script fonts are fetched only for visitors who pick that language.
const INDIC_FONT: Partial<Record<Lang, string>> = { hi: 'Devanagari', ta: 'Tamil', te: 'Telugu', ml: 'Malayalam' }
function loadIndicFont(lang: Lang) {
  const name = INDIC_FONT[lang]
  if (!name || document.getElementById(`font-${lang}`)) return
  const l = document.createElement('link')
  l.id = `font-${lang}`
  l.rel = 'stylesheet'
  l.href = `https://fonts.googleapis.com/css2?family=Noto+Sans+${name}:wght@400;600;800&display=swap`
  document.head.appendChild(l)
}
type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string }
const I18n = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (s) => s })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try { const v = localStorage.getItem('isf-lang'); if (LANGS.some((l) => l.code === v)) return v as Lang } catch { /* storage unavailable */ }
    return 'en'
  })
  useEffect(() => {
    loadIndicFont(lang)
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang === 'ms' ? 'ms-MY' : lang
    try { localStorage.setItem('isf-lang', lang) } catch { /* storage unavailable */ }
  }, [lang])
  const [dict, setDict] = useState<Record<string, string>>({})
  useEffect(() => {
    if (lang === 'en') { setDict({}); return }
    let alive = true
    LOADERS[lang]().then((d) => { if (alive) setDict(d) }).catch(() => undefined)
    return () => { alive = false }
  }, [lang])
  const t = (s: string) => (lang === 'en' ? s : dict[s] ?? s)
  return <I18n.Provider value={{ lang, setLang, t }}>{children}</I18n.Provider>
}

const LOCALES: Record<Lang, string> = { en: 'en-IN', zh: 'zh-CN', th: 'th-TH-u-ca-gregory', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN', ml: 'ml-IN', ms: 'ms-MY' }
export const localeOf = (l: Lang) => LOCALES[l]
export const useI18n = () => useContext(I18n)
