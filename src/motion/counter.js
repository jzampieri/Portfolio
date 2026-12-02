import { gsap } from './gsap'

export const formatNumber = (value, decimals, locale) =>
  new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)

/** Builds a tween on a [data-counter] element. Works scrubbed or as a one-shot. */
export function countUp(el, vars = {}) {
  const { from, to, decimals, locale } = el.dataset
  const state = { v: Number(from) }
  const d = Number(decimals)
  el.textContent = formatNumber(state.v, d, locale)
  return gsap.to(state, {
    v: Number(to),
    duration: 1.6,
    ease: 'power3.out',
    ...vars,
    onUpdate: () => {
      el.textContent = formatNumber(state.v, d, locale)
    },
  })
}
