import { useEffect } from 'react'
import { LangProvider } from './components/LangProvider'
import { Preloader } from './components/Preloader'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Reach } from './components/Reach'
import { Results } from './components/Results'
import { Work } from './components/Work'
import { Stack } from './components/Stack'
import { Education } from './components/Education'
import { Contact } from './components/Contact'
import { useLang } from './lib/i18n'
import { ScrollTrigger } from './lib/gsap'
import { initSmoothScroll } from './lib/smooth-scroll'

function Page() {
  const { lang } = useLang()

  // Copy length changes between languages, so trigger positions are measured again.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [lang])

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
      <Preloader />
    </>
  )
}

export default function App() {
  useEffect(() => {
    const stop = initSmoothScroll()
    // Webfonts change line breaks; measure again once they are in.
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return stop
  }, [])

  return (
    <LangProvider>
      <Page />
    </LangProvider>
  )
}
