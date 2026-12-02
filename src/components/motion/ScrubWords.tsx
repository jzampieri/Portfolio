import { useRef, type ElementType } from 'react'
import { gsap, SplitText, useGSAP, MOTION_OK } from '../../lib/gsap'

interface Props {
  as?: ElementType
  text: string
  className?: string
  id?: string
}

/** A statement that lights up word by word as it is read, tied to the scroll position. */
export function ScrubWords({ as: Tag = 'p', text, className, id }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      gsap.matchMedia().add(MOTION_OK, () => {
        const split = SplitText.create(el, { type: 'words', wordsClass: 'scrub-word' })
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
          },
        )
        return () => split.revert()
      })
    },
    { scope: ref, dependencies: [text], revertOnUpdate: true },
  )

  return (
    <Tag ref={ref} className={className} id={id}>
      {text}
    </Tag>
  )
}
