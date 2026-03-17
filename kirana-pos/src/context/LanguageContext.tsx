import { createContext, useContext, useState, ReactNode } from 'react'
import en from '../locales/en'
import hi from '../locales/hi'
import mr from '../locales/mr'

type Lang = 'en' | 'hi' | 'mr'
const locales = { en, hi, mr }
const langLabels: Record<Lang, string> = { en: 'English', hi: 'हिंदी', mr: 'मराठी' }

interface LangCtx { lang: Lang; t: (key: string) => string; setLang: (l: Lang) => void; langLabel: string }
const LangContext = createContext<LangCtx>({ lang: 'en', t: (k) => k, setLang: () => {}, langLabel: 'English' })

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('kirana_lang') as Lang) || 'en')
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('kirana_lang', l) }
  const t = (key: string): string => (locales[lang] as any)[key] || (locales.en as any)[key] || key
  return <LangContext.Provider value={{ lang, t, setLang, langLabel: langLabels[lang] }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
