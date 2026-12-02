import { useRef } from 'react'
import { useReveal } from '../motion/hooks'
import { usePageMounted } from '../motion/transition-context'
import { useLang } from '../hooks/useLang'
import { Button } from '../components/ui/Button'
import { PixelIcon } from '../components/ui/PixelIcon'
import { Dialog } from '../components/ui/Window'
import styles from './NotFound.module.css'

/** The system-error dialog. "Reiniciar" takes you home. */
export function NotFound() {
  const { t, path } = useLang()
  const root = useRef(null)
  useReveal(root)
  usePageMounted()

  return (
    <section ref={root} className={styles.notFound} data-scene="inicio">
      <title>{`404 — ${t.meta.title}`}</title>
      <Dialog icon={<PixelIcon name="bomb" scale={3} />} className={styles.dialog}>
        <h1 className={styles.title} data-type>
          {t.notFound.title}
        </h1>
        <p className={styles.body} data-appear>
          {t.notFound.body}
        </p>
        <p className={`${styles.code} tnum`} data-appear>
          {t.notFound.code}
        </p>
        <div className={styles.actions} data-appear>
          <Button isDefault to={path('/')}>
            {t.notFound.cta}
          </Button>
        </div>
      </Dialog>
    </section>
  )
}
