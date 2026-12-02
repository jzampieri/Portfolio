import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from '../../lib/gsap'

interface Props {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  locale: string
  className?: string
}

/** Counts up once when it scrolls into view; the final value is in the markup from the start. */
export function Counter({ value, decimals = 0, prefix = '', suffix = '', locale, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const fmt = (n: number) =>
    n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

  useGSAP(
    () => {
      const el = ref.current?.querySelector<HTMLSpanElement>('[data-count]')
      if (!el) return
      gsap.matchMedia().add(MOTION_OK, () => {
        const state = { n: 0 }
        el.textContent = fmt(0)
        const tween = gsap.to(state, {
          n: value,
          duration: 1.8,
          ease: 'expo.out',
          paused: true,
          onUpdate: () => {
            el.textContent = fmt(state.n)
          },
        })
        ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => tween.play() })
        return () => {
          tween.kill()
          el.textContent = fmt(value)
        }
      })
    },
    { scope: ref, dependencies: [value, locale], revertOnUpdate: true },
  )

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{prefix + fmt(value) + suffix}</span>
      <span aria-hidden="true" className="counter">
        {prefix}
        <span data-count>{fmt(value)}</span>
        {suffix}
      </span>
    </span>
  )
}
