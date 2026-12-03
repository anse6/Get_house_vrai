import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import translations from './translations'

const STORAGE_KEY = 'sms-lang'
const LanguageContext = createContext(null)

const readStoredLang = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'fr' || v === 'en' ? v : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(readStoredLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* stockage indisponible */
    }
  }, [lang])

  // t('hero.line1') -> chaîne ; t('book.max', { n: 4 }) remplace {n} ; tr({ en, fr }) -> valeur localisée
  const t = useCallback(
    (path, vars) => {
      const value = path.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), translations[lang]) ?? path
      if (!vars || typeof value !== 'string') return value
      return value.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m))
    },
    [lang],
  )
  const tr = useCallback((obj) => (obj && typeof obj === 'object' ? obj[lang] ?? obj.en : obj), [lang])

  const value = useMemo(() => ({ lang, setLang, t, tr }), [lang, t, tr])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LanguageContext)
