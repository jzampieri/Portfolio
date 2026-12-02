import { useRef } from 'react'
import { useReveal } from '../motion/hooks'
import { usePageMounted } from '../motion/transition-context'
import { useLang } from '../hooks/useLang'
import { Hero } from '../components/scenes/Hero'
import { About } from '../components/scenes/About'
import { Results } from '../components/scenes/Results'
import { Work } from '../components/scenes/Work'
import { System } from '../components/scenes/System'
import { Stack } from '../components/scenes/Stack'
import { Education } from '../components/scenes/Education'
import { Contact } from '../components/scenes/Contact'

export function Home() {
  const { t } = useLang()
  const root = useRef(null)
  useReveal(root)
  usePageMounted()

  return (
    <div ref={root}>
      <title>{t.meta.title}</title>
      <meta name="description" content={t.meta.description} />
      <Hero />
      <About />
      <Results />
      <Work />
      <System />
      <Stack />
      <Education />
      <Contact />
    </div>
  )
}
