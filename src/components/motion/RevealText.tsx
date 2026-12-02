import { useRef, type ElementType, type ReactNode } from 'react'
import { gsap, SplitText, useGSAP, MOTION_OK, ease } from '../../lib/gsap'

interface Props {
  as?: ElementType
  children: ReactNode
  className?: string
  id?: string
  /** Seconds before the lines start rising once triggered. */
  delay?: number
  /** Play on mount (hero) instead of on scroll. */
  immediate?: boolean
}

/** Flattens string children (and strings nested in elements) into one comparable key. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    return textOf((node.props as { children?: ReactNode }).children)
  }
  return ''
}

/**
 * Lines rise out of their own mask, one after another. The text is fully readable
 * without JS and under reduced motion; SplitText only wraps it when motion is allowed.
 */
export function RevealText({ as: Tag = 'p', children, className, id, delay = 0, immediate = false }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      gsap.matchMedia().add(MOTION_OK, () => {
        const split = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'reveal-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: ease.out,
              stagger: 0.09,
              delay,
              ...(immediate
                ? {}
                : { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
            }),
        })
        return () => split.revert()
      })
    },
    // Re-split only when the words change (a language switch), never on an unrelated re-render.
    { scope: ref, dependencies: [textOf(children)], revertOnUpdate: true },
  )

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}
