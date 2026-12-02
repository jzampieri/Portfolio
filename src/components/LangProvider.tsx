import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { dictionaries, type Lang } from '../content/site'
import { LangContext, STORAGE_KEY, initialLang } from '../lib/i18n'

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const t = dictionaries[lang]

  useEffect(() => {
    document.documentElement.lang = t.locale
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* private mode: the choice just won't persist */
    }
  }, [lang, t])

  const toggle = useCallback(() => setLang((l) => (l === 'pt' ? 'en' : 'pt')), [])
  const value = useMemo(() => ({ lang, t, toggle }), [lang, t, toggle])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}
