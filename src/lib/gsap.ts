import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin, useGSAP)

// The app measures every trigger itself once the window has loaded (App.tsx); ScrollTrigger's own
// refresh on load would be a second full pass right as the loader leaves.
ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' })

/** One curve family for the whole site: strong exponential out, never ease-in. */
export const ease = {
  out: 'expo.out',
  inOut: 'expo.inOut',
  soft: 'power3.out',
} as const

gsap.defaults({ ease: ease.out, duration: 1 })

/**
 * Dev only: `?motion=off` takes the reduced-motion path so screenshots show settled content.
 * Production builds ignore the flag and follow the visitor's OS setting.
 */
const forcedStill =
  import.meta.env.DEV &&
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('motion') === 'off'

export const REDUCED = forcedStill ? 'all' : '(prefers-reduced-motion: reduce)'
export const MOTION_OK = forcedStill ? 'not all' : '(prefers-reduced-motion: no-preference)'
/** Pointer effects (magnetism, cursor previews) only where there is a real cursor. */
export const FINE_POINTER = '(hover: hover) and (pointer: fine)'

/** Resting value for every property an entrance animates from. */
const REST: Record<string, number> = {
  autoAlpha: 1,
  opacity: 1,
  x: 0,
  y: 0,
  xPercent: 0,
  yPercent: 0,
  scale: 1,
  rotation: 0,
  '--line': 1,
}

/**
 * An entrance that always lands on the resting state. A plain `from()` reads its end values
 * from the element, so a remount (StrictMode, HMR) can make it "end" on the previous start.
 */
export function enter(targets: gsap.TweenTarget, from: gsap.TweenVars, vars: gsap.TweenVars) {
  const to: gsap.TweenVars = { ...vars }
  Object.keys(from).forEach((key) => {
    to[key] = REST[key] ?? 0
  })
  return gsap.fromTo(targets, from, to)
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED).matches

export { gsap, ScrollTrigger, SplitText, useGSAP }
