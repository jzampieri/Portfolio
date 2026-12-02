import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { gsap } from '../../motion/gsap'
import { useScrollFrame } from '../../motion/hooks'
import { appear } from '../../motion/pixel'
import { reducedMotion } from '../../motion/tokens'
import { TransitionLink } from '../../motion/transition'
import { useTransition } from '../../motion/transition-context'
import { useLang } from '../../hooks/useLang'
import { profile } from '../../content/profile'
import { PixelIcon } from '../ui/PixelIcon'
import styles from './MenuBar.module.css'

const INVERT_KEY = 'jz:invert'

function useClock(locale) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: profile.timeZone,
  }).format(now)
}

function toggleInvert() {
  const root = document.documentElement
  const next = root.dataset.invert !== 'true'
  root.dataset.invert = String(next)
  try {
    localStorage.setItem(INVERT_KEY, String(next))
  } catch {
    /* storage blocked — the choice just won't persist */
  }
}

/** The menu bar: brand, sections (scroll-spied), language, résumé, inverse video and the São Paulo clock. */
export function MenuBar() {
  const { t, path, switchPath } = useLang()
  const { go } = useTransition()
  const { pathname } = useLocation()
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const trigger = useRef(null)
  const time = useClock(t.locale)

  // Scroll spy: the section under the middle of the viewport is highlighted (inverted).
  useScrollFrame(() => {
    let id = ''
    for (const el of document.elementsFromPoint(window.innerWidth / 2, window.innerHeight / 2)) {
      const hit = el.closest('[data-scene]')
      if (hit) {
        id = hit.dataset.scene
        break
      }
    }
    setActive(id)
  }, [pathname])

  // Pull-down menu: items redraw one by one; Esc or a click outside closes it.
  useEffect(() => {
    if (!open) return
    const items = menu.current.querySelectorAll('[data-item]')
    const focusFirst = () => items[0]?.focus({ preventScroll: true })
    // Focus only once the item is drawn — a hidden element cannot take focus.
    if (reducedMotion()) {
      gsap.set(items, { visibility: 'visible' })
      focusFirst()
    } else {
      appear(items, 0.03)
    }
    const focusCall = gsap.delayedCall(0.05, focusFirst)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    const onDown = (e) => {
      if (!menu.current?.contains(e.target) && !trigger.current?.contains(e.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
      focusCall.kill()
      gsap.set(items, { clearProps: 'visibility' })
    }
  }, [open])

  const jump = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    go(path(`/#${id}`))
  }

  return (
    <header className={styles.bar} data-chrome>
      <TransitionLink to={path('/')} className={styles.brand} aria-label={profile.fullName}>
        <PixelIcon name="mark" scale={2} />
        <span className={styles.brandName}>{profile.fullName}</span>
      </TransitionLink>

      <nav className={styles.sections} aria-label="Seções">
        {t.nav.sections.map((s) => (
          <a
            key={s.id}
            href={path(`/#${s.id}`)}
            onClick={jump(s.id)}
            className={styles.item}
            aria-current={active === s.id ? 'true' : undefined}
          >
            {s.label}
          </a>
        ))}
      </nav>

      <div className={styles.pulldown}>
        <button
          ref={trigger}
          type="button"
          className={styles.item}
          aria-expanded={open}
          aria-controls="pulldown-menu"
          onClick={() => setOpen((o) => !o)}
          data-open={open}
        >
          {t.nav.menu}
        </button>
        {open && (
          <ul ref={menu} id="pulldown-menu" className={styles.menu}>
            {t.nav.sections.map((s) => (
              <li key={s.id}>
                <a href={path(`/#${s.id}`)} onClick={jump(s.id)} className={styles.menuItem} data-item>
                  {s.label}
                </a>
              </li>
            ))}
            <li className={styles.sep} aria-hidden="true" />
            <li>
              <a href={profile.resume} download className={styles.menuItem} data-item>
                {t.nav.resume}
              </a>
            </li>
          </ul>
        )}
      </div>

      <div className={styles.right}>
        <button type="button" className={styles.item} onClick={toggleInvert} aria-label={t.menu.invert} title={t.menu.invert}>
          <span className={styles.invertGlyph} aria-hidden="true" />
        </button>
        <TransitionLink to={switchPath()} className={styles.item} aria-label={t.nav.langAria}>
          {t.nav.langLabel}
        </TransitionLink>
        <a href={profile.resume} download className={`${styles.item} ${styles.resume}`}>
          {t.nav.resume}
        </a>
        <span className={`${styles.clock} tnum`} title={t.menu.clock}>
          {time}
        </span>
      </div>
    </header>
  )
}
