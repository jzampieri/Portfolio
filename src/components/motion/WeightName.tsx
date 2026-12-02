import { useRef, type ElementType } from 'react'
import { gsap, useGSAP, FINE_POINTER, MOTION_OK } from '../../lib/gsap'

export const WEIGHT_REST = 460
const WEIGHT_MIN = 300
const WEIGHT_MAX = 860
const REACH = 440

interface Props {
  text: string
  as?: ElementType
  id?: string
  className?: string
}

/**
 * The name with weight: letters near the cursor get heavier, the rest relax.
 * The field is the closest `[data-weight-field]` ancestor, so the effect starts before
 * the pointer reaches the letters. Mouse only, and off under reduced motion.
 */
export function WeightName({ text, as: Tag = 'p', id, className }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const name = ref.current
      if (!name) return
      gsap.matchMedia().add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
        const field = name.closest<HTMLElement>('[data-weight-field]') ?? name
        const chars = gsap.utils.toArray<HTMLElement>('.wn__ch', name)
        const setters = chars.map((c) => gsap.quickTo(c, '--w', { duration: 0.55, ease: 'power3.out' }))

        const move = (e: PointerEvent) => {
          const box = name.getBoundingClientRect()
          const dy = Math.max(0, Math.abs(e.clientY - (box.top + box.height / 2)) - box.height / 2)
          chars.forEach((c, i) => {
            const r = c.getBoundingClientRect()
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), dy)
            const pull = gsap.utils.clamp(0, 1, 1 - d / REACH)
            setters[i](WEIGHT_MIN + (WEIGHT_MAX - WEIGHT_MIN) * pull * pull)
          })
        }
        const leave = () => setters.forEach((set) => set(WEIGHT_REST))

        field.addEventListener('pointermove', move)
        field.addEventListener('pointerleave', leave)
        return () => {
          field.removeEventListener('pointermove', move)
          field.removeEventListener('pointerleave', leave)
        }
      })
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} id={id} className={`wn ${className ?? ''}`} aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} className="wn__word" aria-hidden="true">
          {[...word].map((c, ci) => (
            <span key={ci} className="wn__ch">
              {c}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}
