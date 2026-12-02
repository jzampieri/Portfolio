import { useLocation } from 'react-router'
import pt from '../content/pt'
import en from '../content/en'

const dictionaries = { pt, en }

export const langFromPath = (pathname) => (pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'pt')

/** Path without the language prefix, e.g. '/en/work/keeta' → '/work/keeta'. */
export const stripLang = (pathname) => pathname.replace(/^\/en(?=\/|$)/, '') || '/'

export const localize = (lang, path) => {
  if (lang === 'pt') return path
  return path === '/' ? '/en' : path.startsWith('/#') ? `/en${path.slice(1)}` : `/en${path}`
}

export function useLang() {
  const { pathname } = useLocation()
  const lang = langFromPath(pathname)
  return {
    lang,
    t: dictionaries[lang],
    path: (p) => localize(lang, p),
    switchPath: () => localize(lang === 'pt' ? 'en' : 'pt', stripLang(pathname)),
  }
}
