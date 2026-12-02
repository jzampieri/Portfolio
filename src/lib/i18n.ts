import { createContext, useContext } from 'react'
import { dictionaries, type Dictionary, type Lang } from '../content/site'

export interface LangValue {
  lang: Lang
  t: Dictionary
  toggle: () => void
}

export const LangContext = createContext<LangValue>({
  lang: 'pt',
  t: dictionaries.pt,
  toggle: () => {},
})

export const useLang = () => useContext(LangContext)

export const STORAGE_KEY = 'jz-lang'

export function initialLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'pt'
  } catch {
    return 'pt'
  }
}
