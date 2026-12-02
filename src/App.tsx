import { useEffect } from 'react'
import { LangProvider } from './components/LangProvider'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Reach } from './components/Reach'
import { Results } from './components/Results'
import { Work } from './components/Work'
import { Stack } from './components/Stack'
import { Education } from './components/Education'
import { Contact } from './components/Contact'
import { Cursor } from './components/motion/Cursor'
import { ScrollTrigger } from './lib/gsap'
import { introReady, signalReady } from './lib/intro'
import { initSmoothScroll, setScrollLocked } from './lib/smooth-scroll'

function Page() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Reach />
        <Results />
        <Work />
        <Stack />
        <Education />
        <Contact />
      </main>
      <Cursor />
    </>
  )
}

export default function App() {
  useEffect(() => {
    const stop = initSmoothScroll()
    let alive = true
    let frame = 0

    // While the loader is up the page stays still; it is released as the squares leave.
    if (document.documentElement.classList.contains('is-loading')) setScrollLocked(true)
    introReady.then(() => alive && setScrollLocked(false))

    /*
      Everything heavy happens behind the loader, in one pass: once the window has loaded, every trigger
      is measured once, and two quiet frames later the loader is told it may go. Its exit and the hero
      entrance then run on an idle main thread.
    */
    const loaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
    loaded.then(() => {
      if (!alive) return
      ScrollTrigger.refresh()
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => alive && signalReady())
      })
    })

    // only if the font missed the first render (the cap in main.tsx): its line breaks need measuring
    if (document.fonts && document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => alive && ScrollTrigger.refresh())
    }

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      stop()
    }
  }, [])

  return (
    <LangProvider>
      <Page />
    </LangProvider>
  )
}
