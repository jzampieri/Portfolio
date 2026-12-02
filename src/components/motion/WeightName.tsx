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

        /*
          Letter centres are measured once per hover (and again after a scroll), never per move: reading
          layout right after a weight change forces the whole page to lay out again, on every move.
        */
        let box: DOMRect | null = null
        let centres: number[] = []
        const measure = () => {
          box = name.getBoundingClientRect()
          centres = chars.map((c) => {
            const r = c.getBoundingClientRect()
            return r.left + r.width / 2
          })
        }
        const forget = () => {
          box = null
        }

        const move = (e: PointerEvent) => {
          if (!box) measure()
          const b = box!
          const dy = Math.max(0, Math.abs(e.clientY - (b.top + b.height / 2)) - b.height / 2)
          centres.forEach((x, i) => {
            const pull = gsap.utils.clamp(0, 1, 1 - Math.hypot(e.clientX - x, dy) / REACH)
            setters[i](WEIGHT_MIN + (WEIGHT_MAX - WEIGHT_MIN) * pull * pull)
          })
        }
        const leave = () => {
          forget()
          setters.forEach((set) => set(WEIGHT_REST))
        }

        field.addEventListener('pointermove', move)
        field.addEventListener('pointerleave', leave)
        window.addEventListener('scroll', forget, { passive: true })
        window.addEventListener('resize', forget)
        return () => {
          field.removeEventListener('pointermove', move)
          field.removeEventListener('pointerleave', leave)
          window.removeEventListener('scroll', forget)
          window.removeEventListener('resize', forget)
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
