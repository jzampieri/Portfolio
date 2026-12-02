import { useRef } from 'react'
import { gsap, useGSAP } from '../../motion/gsap'
import { MQ } from '../../motion/tokens'
import { playWhenOpen } from '../../motion/gate'
import { openWindow } from '../../motion/hooks'
import { appear } from '../../motion/pixel'
import { useTransition } from '../../motion/transition-context'
import { useLang } from '../../hooks/useLang'
import { profile } from '../../content/profile'
import { Button } from '../ui/Button'
import { PixelIcon } from '../ui/PixelIcon'
import { Window } from '../ui/Window'
import styles from './Hero.module.css'

/**
 * The desktop. One sequence: icons appear one by one → the main window zooms open from julio.app →
 * the name types itself → the rest of the window redraws.
 */
export function Hero() {
  const { t, path } = useLang()
  const { go } = useTransition()
  const root = useRef(null)

  const icons = [
    { id: 'sobre', icon: 'terminal', label: t.desktop.julio },
    { id: 'trabalho', icon: 'folder', label: t.desktop.work },
    { id: 'sistema', icon: 'diagram', label: t.desktop.system },
    { id: 'contato', icon: 'envelope', label: t.desktop.contact },
    { id: 'resume', icon: 'document', label: t.desktop.resume, href: profile.resume },
  ]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, reduce: MQ.reduce }, (ctx) => {
        const win = root.current.querySelector('[data-window]')
        const deskIcons = gsap.utils.toArray('[data-desk-icon]')
        if (ctx.conditions.reduce) {
          gsap.set([win, ...win.querySelectorAll('[data-appear]')], { visibility: 'visible' })
          return
        }
        gsap.set(deskIcons, { visibility: 'hidden' })
        const intro = gsap
          .timeline({ paused: true })
          .add(appear(deskIcons, 0.09))
          .add(() => openWindow(win, deskIcons[0].getBoundingClientRect()), '+=0.15')
        return playWhenOpen(intro)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const open = (item) => (e) => {
    if (item.href) return
    e.preventDefault()
    go(path(`/#${item.id}`))
  }

  return (
    <section ref={root} id="inicio" className={styles.hero} data-scene="inicio">
      <div className={`container ${styles.desk}`}>
        <Window title={t.windows.hero} open="manual" as="div" className={styles.window} bodyClassName={styles.body}>
          <p className="label" data-appear>
            {t.hero.eyebrow}
          </p>
          <h1 className={`${styles.name} caret`} data-type>
            {profile.fullName}
          </h1>
          <p className={styles.role} data-appear>
            {t.hero.role}
          </p>
          <p className={styles.current} data-appear>
            {t.hero.current}
          </p>
          <div className={styles.ctas} data-appear>
            <Button
              isDefault
              href={path('/#trabalho')}
              onClick={(e) => {
                e.preventDefault()
                go(path('/#trabalho'))
              }}
            >
              {t.hero.ctaWork}
            </Button>
            <Button href={profile.resume} download>
              {t.hero.ctaResume}
            </Button>
          </div>
        </Window>

        <ul className={styles.icons} aria-label={t.desktop.label}>
          {icons.map((item) => (
            <li key={item.id}>
              <a
                href={item.href || path(`/#${item.id}`)}
                onClick={open(item)}
                className={styles.icon}
                data-desk-icon
                {...(item.href && { download: '' })}
              >
                <PixelIcon name={item.icon} scale={2} />
                <span className={styles.iconLabel}>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
