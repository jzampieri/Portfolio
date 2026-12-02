import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../../motion/gsap'
import { reducedMotion } from '../../motion/tokens'
import { openGate } from '../../motion/gate'
import { startScroll, stopScroll } from '../../motion/lenis'
import { appear, createDitherCover, typeOn, zoomRects } from '../../motion/pixel'
import { PixelIcon } from '../ui/PixelIcon'
import { BlockBar } from '../ui/Button'
import styles from './Boot.module.css'

const KEY = 'jz:booted'

function alreadyBooted() {
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

function markBooted() {
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    /* private mode — boot again next time */
  }
}

/**
 * First visit per session: icon → welcome dialog zooms open → progress fills in blocks (while fonts load)
 * → the boot screen dithers away into the page. One sequence, ~2s.
 */
export function Boot({ welcome, loading }) {
  const [done, setDone] = useState(() => alreadyBooted() || reducedMotion())
  const root = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    if (done) openGate()
  }, [done])

  useGSAP(
    () => {
      if (done) return
      stopScroll()
      let alive = true
      const icon = root.current.querySelector('[data-boot-icon]')
      const dialog = root.current.querySelector('[data-boot-dialog]')
      const cells = root.current.querySelectorAll('[data-cell]')

      const intro = gsap
        .timeline()
        .set(icon, { visibility: 'visible' }, 0.15)
        .add(() => zoomRects(icon.getBoundingClientRect(), dialog.getBoundingClientRect()), 0.45)
        .set(dialog, { visibility: 'visible' }, 0.45 + 0.2)
        .add(typeOn(root.current.querySelector('[data-boot-title]')), '>')
        .add(appear(cells, 0.03), '>')

      Promise.all([document.fonts.ready, intro.then()]).then(() => {
        if (!alive) return
        markBooted()
        const dither = createDitherCover(canvas.current)
        gsap.delayedCall(0.2, () => {
          dither.fill()
          gsap.set(root.current.querySelector('[data-boot-screen]'), { display: 'none' })
          startScroll()
          dither.uncover(0.6).then(() => {
            openGate()
            setDone(true)
          })
        })
      })
      return () => {
        alive = false
      }
    },
    { scope: root },
  )

  if (done) return null

  return (
    <div ref={root} className={styles.boot} aria-live="polite" aria-label={loading} data-chrome>
      <div className={styles.screen} data-boot-screen>
        <div className={styles.icon} data-boot-icon>
          <PixelIcon name="terminal" scale={4} />
        </div>
        <div className={styles.dialog} data-boot-dialog>
          <div className={styles.inner}>
            <p className={styles.title} data-boot-title>
              {welcome}
            </p>
            <p className={styles.loading}>{loading}</p>
            <BlockBar value={1} max={1} cells={24} label={loading} />
          </div>
        </div>
      </div>
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
    </div>
  )
}
