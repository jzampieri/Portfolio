import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { ScrollTrigger } from './motion/gsap'
import { useSmoothScroll } from './motion/lenis'
import { TransitionProvider } from './motion/transition'
import { useLang } from './hooks/useLang'
import { Boot } from './components/global/Boot'
import { MenuBar } from './components/global/MenuBar'
import { Footer } from './components/global/Footer'
import { Home } from './pages/Home'
import { Case } from './pages/Case'
import { NotFound } from './pages/NotFound'

function Shell() {
  const location = useLocation()
  const { t, lang } = useLang()
  useSmoothScroll()

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'
  }, [lang])

  // Late font swaps change line lengths; re-measure every trigger once they settle.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <TransitionProvider>
      <a href="#main" className="skip-link">
        {t.skip}
      </a>
      <Boot welcome={t.boot.welcome} loading={t.boot.loading} />
      <MenuBar />
      <main id="main" tabIndex={-1}>
        {/* Keyed by path so every route change remounts the page and its timelines. */}
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<Case />} />
          <Route path="/en" element={<Home />} />
          <Route path="/en/work/:slug" element={<Case />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </TransitionProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
