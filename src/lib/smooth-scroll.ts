import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

let lenis: Lenis | null = null

/** Inertial scroll driven by the GSAP ticker, so ScrollTrigger and Lenis share one clock. */
export function initSmoothScroll() {
  if (prefersReducedMotion()) return () => {}

  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 })
  lenis.on('scroll', ScrollTrigger.update)

  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/** Put the page at an exact position with no easing (used behind the language curtain). */
export function jumpTo(y: number) {
  if (lenis) {
    // Lenis caches the scroll limit; after a remount it can still hold the empty page's height
    lenis.resize()
    lenis.scrollTo(y, { immediate: true, force: true })
  } else window.scrollTo(0, y)
}

/** Hold the page still (loader, open menu) and release it again. */
export function setScrollLocked(locked: boolean) {
  document.documentElement.classList.toggle('is-locked', locked)
  if (locked) lenis?.stop()
  else lenis?.start()
}

const NAV_OFFSET = 24

/** Scroll to a section and move focus to its heading, so keyboard users land there too. */
export function scrollToId(id: string) {
  const target = id === 'top' ? document.body : document.getElementById(id)
  if (!target) return

  const focus = () => {
    if (id === 'top') return
    const heading = target.querySelector<HTMLElement>('h2, h1') ?? target
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }

  if (lenis) {
    lenis.scrollTo(id === 'top' ? 0 : target, {
      offset: id === 'top' ? 0 : -NAV_OFFSET,
      duration: 1.4,
      easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
      onComplete: focus,
    })
    return
  }

  const y = id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET
  window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  focus()
}
