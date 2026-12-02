import { useRef, useState } from 'react'
import { profile } from '../content/site'
import { gsap, useGSAP, ease, prefersReducedMotion } from '../lib/gsap'
import { markIntroDone, rememberIntro, shouldPlayIntro } from '../lib/intro'
import { setScrollLocked } from '../lib/smooth-scroll'

/**
 * First-visit curtain: the count runs to 100, then the sheet lifts with a curved edge
 * that flattens as it leaves. Skipped for reduced motion and for repeat visits in a session.
 */
export function Preloader() {
  const [active, setActive] = useState(() => shouldPlayIntro(prefersReducedMotion()))
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!active) {
        markIntroDone()
        return
      }
      setScrollLocked(true)
      const count = rootRef.current?.querySelector<HTMLElement>('[data-count]')
      const state = { n: 0 }

      const tl = gsap.timeline({
        onComplete: () => {
          rememberIntro()
          setScrollLocked(false)
          setActive(false)
        },
      })

      tl.from('.loader__name > span', { yPercent: 110, duration: 0.9, stagger: 0.06 })
        .to(
          state,
          {
            n: 100,
            duration: 1.5,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (count) count.textContent = String(Math.round(state.n)).padStart(3, '0')
            },
          },
          0.1,
        )
        .to(
          '.loader__name > span, .loader__count > span',
          { yPercent: -110, duration: 0.6, ease: 'power3.in', stagger: 0.03 },
          '+=0.1',
        )
        .add(() => markIntroDone(), '-=0.05')
        .to('.loader', { yPercent: -100, duration: 1, ease: ease.inOut }, '<')
        .to('.loader__curve', { scaleY: 0, duration: 1, ease: ease.inOut }, '<')
    },
    { scope: rootRef, dependencies: [active] },
  )

  if (!active) return null

  return (
    <div ref={rootRef} className="loader-wrap" aria-hidden="true">
      <div className="loader">
        <p className="loader__name">
          <span>{profile.firstName}</span> <span>{profile.lastName}</span>
        </p>
        <p className="loader__count">
          <span data-count>000</span>
        </p>
        <span className="loader__curve" />
      </div>
    </div>
  )
}
