import { useRef, type ReactNode } from 'react'
import { gsap, useGSAP, FINE_POINTER, MOTION_OK } from '../../lib/gsap'

interface Props {
  children: ReactNode
  /** How far the element follows the cursor, as a fraction of the offset. */
  strength?: number
  className?: string
}

/**
 * The wrapped control leans toward the cursor and its label leans further, which gives the
 * press a sense of depth. Springs back with elastic settle on leave. Mouse only.
 */
export function Magnetic({ children, strength = 0.35, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      gsap.matchMedia().add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
        const label = el.querySelector<HTMLElement>('[data-magnetic-label]')
        const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
        const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })
        const lxTo = label ? gsap.quickTo(label, 'x', { duration: 0.6, ease: 'power3.out' }) : null
        const lyTo = label ? gsap.quickTo(label, 'y', { duration: 0.6, ease: 'power3.out' }) : null

        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          const dx = e.clientX - (r.left + r.width / 2)
          const dy = e.clientY - (r.top + r.height / 2)
          xTo(dx * strength)
          yTo(dy * strength)
          lxTo?.(dx * strength * 0.5)
          lyTo?.(dy * strength * 0.5)
        }
        const leave = () => {
          gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' })
          if (label) gsap.to(label, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' })
        }

        el.addEventListener('pointermove', move)
        el.addEventListener('pointerleave', leave)
        return () => {
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerleave', leave)
        }
      })
    },
    { scope: ref },
  )

  return (
    <span ref={ref} className={`magnetic ${className ?? ''}`}>
      {children}
    </span>
  )
}
