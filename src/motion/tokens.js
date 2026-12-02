// Motion system — the only source of timings. 1-bit screens redraw in discrete frames,
// so most motion is stepped; smooth eases are kept for scroll-linked work only.

export const ease = {
  linear: 'none',
  out: 'power2.out',
  inOut: 'power2.inOut',
  steps: (n) => `steps(${n})`,
}

export const dur = {
  frame: 0.035, // one "redraw" of a zoom rect
  type: 0.028, // per character when typing
  appear: 0.07, // per item when a list populates
  dissolve: 0.45, // dither cover in / out
  count: 0.9, // counters and block bars
  queue: 0.55, // gap between two windows that come into view together
}

export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px)',
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches
