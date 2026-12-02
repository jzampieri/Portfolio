import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from './gsap'
import { reducedMotion } from './tokens'

let lenis = null
let stopped = false

export const getLenis = () => lenis

/** Smooth scroll driven by GSAP's ticker so ScrollTrigger never samples a stale position. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
    lenis.on('scroll', ScrollTrigger.update)
    if (stopped) lenis.stop()
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
    }
  }, [])
}

export function scrollToTarget(target, { immediate = false, offset = 0 } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { immediate, offset, duration: 1.4, force: true })
    return
  }
  const behavior = immediate || reducedMotion() ? 'instant' : 'smooth'
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior })
}

export function stopScroll() {
  stopped = true
  lenis?.stop()
  document.documentElement.style.overflow = 'hidden'
}

export function startScroll() {
  stopped = false
  lenis?.start()
  document.documentElement.style.overflow = ''
}
