import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { dictionaries, type Lang } from '../content/site'
import { LangContext, STORAGE_KEY, initialLang } from '../lib/i18n'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap'
import { jumpTo } from '../lib/smooth-scroll'

type Anchor = { index: number; offset: number }

/** The first section still visible at the top of the screen, and how far its top sits from there. */
function readAnchor(): Anchor | null {
  const sections = [...document.querySelectorAll<HTMLElement>('main section')]
  const index = sections.findIndex((s) => s.getBoundingClientRect().bottom > 0)
  return index < 0 ? null : { index, offset: sections[index].getBoundingClientRect().top }
}

/** What the curtain says while it covers the page: the language you are going to. */
const DESTINATION: Record<Lang, string> = { pt: 'Português', en: 'English' }

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [incoming, setIncoming] = useState<Lang>(lang)
  const t = dictionaries[lang]
  const curtainRef = useRef<HTMLDivElement>(null)
  const busyRef = useRef(false)
  const anchorRef = useRef<Anchor | null>(null)

  /*
    The remount briefly empties the page and pinned sections re-measure, so a saved pixel
    offset drifts. Instead the reader goes back to the same section, at the same distance from
    the top of the screen, two frames later when every trigger has been measured again.
  */
  useLayoutEffect(() => {
    const anchor = anchorRef.current
    if (!anchor) return
    anchorRef.current = null
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        ScrollTrigger.refresh()
        const section = document.querySelectorAll<HTMLElement>('main section')[anchor.index]
        if (section) jumpTo(section.getBoundingClientRect().top + window.scrollY - anchor.offset)
        ScrollTrigger.update()
      })
    })
    return () => cancelAnimationFrame(id)
  }, [lang])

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

  /*
    Switching language is a scene change: a curtain rises with the destination's name,
    the copy swaps underneath while the page is covered, and the curtain leaves upward.
  */
  const toggle = useCallback(() => {
    const next: Lang = lang === 'pt' ? 'en' : 'pt'
    const curtain = curtainRef.current
    if (!curtain || prefersReducedMotion()) {
      anchorRef.current = readAnchor()
      setLang(next)
      return
    }
    if (busyRef.current) return
    busyRef.current = true
    setIncoming(next)
    const word = curtain.querySelector('.lang-curtain__word')

    gsap
      .timeline({
        onComplete: () => {
          busyRef.current = false
        },
      })
      .set(curtain, { autoAlpha: 1, pointerEvents: 'auto' })
      .fromTo(
        curtain,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' },
      )
      .fromTo(word, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, '-=0.3')
      .add(() => {
        anchorRef.current = readAnchor()
        setLang(next)
      })
      .to(word, { yPercent: -110, duration: 0.45, ease: 'power3.in' }, '+=0.25')
      .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' }, '-=0.15')
      .set(curtain, { autoAlpha: 0, pointerEvents: 'none' })
  }, [lang])

  const value = useMemo(() => ({ lang, t, toggle }), [lang, t, toggle])

  return (
    <LangContext.Provider value={value}>
      {/*
        Keyed by language: the page remounts behind the curtain. SplitText rewrites the DOM of
        every animated text, so letting React reconcile new copy into it would remove nodes it
        no longer owns. A fresh tree per language also replays every reveal cleanly.
      */}
      <Fragment key={lang}>{children}</Fragment>
      <div ref={curtainRef} className="lang-curtain" aria-hidden="true">
        <span className="lang-curtain__mask">
          <span className="lang-curtain__word">{DESTINATION[incoming]}</span>
        </span>
      </div>
    </LangContext.Provider>
  )
}
