import { useEffect } from 'react'
import { gsap, ScrollTrigger, useGSAP } from './gsap'
import { MQ, dur } from './tokens'
import { whenOpen } from './gate'
import { appear, linesOn, seedRect, typeOn, zoomRects } from './pixel'
import { countUp } from './counter'

/**
 * What happens inside a window once it is open, one thing after another:
 * headings type → paragraphs redraw line by line → lists populate, while counters, bars and ticks run.
 */
export function windowContents(win) {
  const tl = gsap.timeline()
  win.querySelectorAll('[data-type]').forEach((el) => tl.add(typeOn(el), '>'))
  const after = tl.duration()
  win.querySelectorAll('[data-lines]').forEach((el) => tl.add(linesOn(el), after))
  const items = win.querySelectorAll('[data-appear]')
  if (items.length) tl.add(appear(items), after)
  win.querySelectorAll('[data-counter]').forEach((el) => tl.add(countUp(el, { duration: dur.count, ease: 'steps(12)' }), after))
  const cells = win.querySelectorAll('[data-cell]')
  if (cells.length) tl.add(appear(cells, 0.018), after)
  const ticks = win.querySelectorAll('[data-tick]')
  if (ticks.length) tl.add(appear(ticks, 0.03), after + 0.1)
  win.querySelectorAll('[data-scan]').forEach((el) => {
    const scan = el.scan?.()
    if (scan) tl.add(scan, 0)
  })
  return tl
}

/** Zoom rects from `from` (or the window's centre), then the window and its contents. */
export function openWindow(win, from) {
  const to = win.getBoundingClientRect()
  return gsap
    .timeline()
    .add(zoomRects(from || seedRect(to), to))
    .set(win, { visibility: 'visible' }, '-=0.07')
    .add(windowContents(win))
}

function showAll(root) {
  gsap.set(root.querySelectorAll('[data-window], [data-appear], [data-cell], [data-tick]'), { visibility: 'visible' })
}

/**
 * Page-level: every [data-window] inside `scope` opens once when it scrolls into view.
 * `data-window="manual"` windows are opened by their own component.
 */
export function useReveal(scope) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      let alive = true
      whenOpen().then(() => {
        if (!alive) return
        mm.add({ motion: MQ.motion, reduce: MQ.reduce }, (ctx) => {
          if (ctx.conditions.reduce) {
            showAll(scope.current)
            return
          }
          // Animations started from scroll callbacks live outside the context; track them to kill on unmount.
          const live = []
          // Windows that enter together queue up: each opening starts when the previous zoom is done,
          // so only one thing animates at a time. data-window-delay adds extra wait for a specific window.
          let nextSlot = 0
          gsap.utils.toArray('[data-window]:not([data-window="manual"])', scope.current).forEach((win) => {
            ScrollTrigger.create({
              trigger: win,
              start: 'top 85%',
              once: true,
              onEnter: () => {
                // Jumped past (menu link, fast scroll): draw it finished instead of making the user wait.
                const r = win.getBoundingClientRect()
                if (r.bottom < 0 || r.top > window.innerHeight) {
                  openWindow(win).progress(1)
                  return
                }
                const now = gsap.ticker.time
                const delay = Math.max(0, nextSlot - now) + Number(win.dataset.windowDelay || 0)
                nextSlot = now + delay + dur.queue
                live.push(gsap.delayedCall(delay, () => live.push(openWindow(win))))
              },
            })
          })
          return () => live.forEach((anim) => anim.kill())
        })
      })
      return () => {
        alive = false
        mm.revert()
      }
    },
    { scope },
  )
}

/** Runs `cb` at most once per frame on scroll/resize (and once on mount). */
export function useScrollFrame(cb, deps = []) {
  useEffect(() => {
    let raf = 0
    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        cb()
      })
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
