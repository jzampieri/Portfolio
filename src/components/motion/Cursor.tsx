import { useRef } from 'react'
import { gsap, useGSAP, FINE_POINTER, MOTION_OK } from '../../lib/gsap'

/**
 * A contextual cursor. Anything with `data-cursor="Label"` grows a circle under the pointer that
 * says what a click does; inside `[data-cursor-dark]` it inverts. The system cursor stays visible,
 * so nothing about pointing changes for anyone who relies on it. Mouse and motion only.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useGSAP(() => {
    gsap.matchMedia().add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
      const el = ref.current
      const label = labelRef.current
      if (!el || !label) return

      gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 })
      const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' })
      let current: HTMLElement | null = null
      let text = ''

      const show = () =>
        gsap.to(el, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.7)', overwrite: 'auto' })
      const hide = () => gsap.to(el, { scale: 0, autoAlpha: 0, duration: 0.3, ease: 'power3.in', overwrite: 'auto' })

      const sync = (target: HTMLElement | null, x?: number, y?: number) => {
        const next = target?.dataset.cursor ?? ''
        if (target === current && next === text) return
        const wasShown = text !== ''
        current = target
        if (next && next !== text) {
          label.textContent = next
          // a label change while shown (Copiar -> Copiado) gets a small pop of feedback
          if (wasShown) gsap.fromTo(el, { scale: 0.86 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' })
        }
        text = next
        el.classList.toggle('is-dark', !!target?.closest('[data-cursor-dark]'))
        if (next && !wasShown) {
          if (x !== undefined && y !== undefined) gsap.set(el, { x, y })
          show()
        } else if (!next) hide()
      }

      const move = (e: PointerEvent) => {
        xTo(e.clientX)
        yTo(e.clientY)
        sync((e.target as Element | null)?.closest<HTMLElement>('[data-cursor]') ?? null, e.clientX, e.clientY)
      }
      // labels can change on click (React re-renders the attribute); read it again next frame
      const click = () => requestAnimationFrame(() => current && sync(current))
      const leave = () => sync(null)

      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('click', click)
      document.documentElement.addEventListener('pointerleave', leave)
      return () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('click', click)
        document.documentElement.removeEventListener('pointerleave', leave)
      }
    })
  })

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span ref={labelRef} className="cursor__label" />
    </div>
  )
}
