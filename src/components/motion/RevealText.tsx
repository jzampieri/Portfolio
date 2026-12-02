import { useRef, type ElementType, type ReactNode } from 'react'
import { gsap, SplitText, useGSAP, MOTION_OK, ease } from '../../lib/gsap'

interface Props {
  as?: ElementType
  children: ReactNode
  className?: string
  id?: string
  /** Seconds before the reveal starts once triggered. */
  delay?: number
  /** Play on mount instead of on scroll. */
  immediate?: boolean
  /** 'chars' flips letters up in 3D (section titles); 'lines' raises whole lines (copy). Headings default to chars. */
  variant?: 'lines' | 'chars'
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
 * Text that arrives. Lines rise out of their own mask; titles go further, each letter
 * tipping up from below its baseline in 3D, one after another. Readable without JS and
 * under reduced motion: SplitText only wraps the text when motion is allowed.
 */
export function RevealText({ as: Tag = 'p', children, className, id, delay = 0, immediate = false, variant }: Props) {
  const ref = useRef<HTMLElement>(null)
  const mode = variant ?? (Tag === 'h2' ? 'chars' : 'lines')

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      gsap.matchMedia().add(MOTION_OK, () => {
        const trigger = immediate ? {} : { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }
        const split = SplitText.create(el, {
          type: mode === 'chars' ? 'lines,words,chars' : 'lines',
          mask: 'lines',
          linesClass: 'reveal-line',
          wordsClass: 'reveal-word',
          charsClass: 'reveal-char',
          autoSplit: true,
          onSplit: (self) =>
            mode === 'chars'
              ? gsap.fromTo(
                  self.chars,
                  { yPercent: 105, rotationX: -80, autoAlpha: 0 },
                  {
                    yPercent: 0,
                    rotationX: 0,
                    autoAlpha: 1,
                    transformOrigin: '50% 100%',
                    duration: 1.3,
                    ease: ease.out,
                    stagger: 0.022,
                    delay,
                    ...trigger,
                  },
                )
              : gsap.fromTo(
                  self.lines,
                  { yPercent: 110 },
                  { yPercent: 0, duration: 1.1, ease: ease.out, stagger: 0.09, delay, ...trigger },
                ),
        })
        return () => split.revert()
      })
    },
    // Re-split only when the words change (a language switch), never on an unrelated re-render.
    { scope: ref, dependencies: [textOf(children), mode], revertOnUpdate: true },
  )

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}
