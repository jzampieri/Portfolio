import { useRef, type MouseEvent } from 'react'
import { profile } from '../content/site'
import { useLang } from '../lib/i18n'
import { gsap, SplitText, useGSAP, ease, MOTION_OK } from '../lib/gsap'
import { introReady } from '../lib/intro'
import { scrollToId } from '../lib/smooth-scroll'
import { Magnetic } from './motion/Magnetic'
import { Words } from './motion/Words'
import { WeightName } from './motion/WeightName'
import { DotField } from './motion/DotField'

let entrancePlayed = false

export function Hero() {
  const { t } = useLang()
  const h = t.hero
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return

      gsap.matchMedia().add(MOTION_OK, () => {
        /* The sentence ends in whatever he is working on: one object per company, on a loop. */
        const objects = gsap.utils.toArray<HTMLElement>('.hero__object')
        // y is pinned to 0 so a remount (StrictMode, HMR) can never leave a pixel offset behind
        gsap.set(objects, { y: 0, yPercent: 110, autoAlpha: 1 })
        const loop = gsap.timeline({ paused: true, repeat: -1 })
        objects.forEach((el, i) => {
          const next = objects[(i + 1) % objects.length]
          loop
            .to(el, { yPercent: -110, duration: 0.9, ease: ease.inOut }, '+=2.4')
            .fromTo(next, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: ease.inOut }, '<')
        })

        /* Entrance, held until the loader's squares start to leave. Explicit end values throughout. */
        const lead = SplitText.create('.hero__lead', { type: 'lines', mask: 'lines', linesClass: 'reveal-line' })
        const chars = gsap.utils.toArray<HTMLElement>('.hero__name .wn__ch')
        const intro = gsap.timeline({ paused: true, defaults: { ease: ease.out }, onComplete: () => loop.play() })
        intro
          // transforms only: animating the variable weight of type this large re-lays out the page every frame
          .fromTo(chars, { yPercent: 105 }, { yPercent: 0, duration: 1.4, stagger: 0.035 }, 0)
          .fromTo(lead.lines, { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0.15)
          .to(objects[0], { yPercent: 0, duration: 1.2 }, 0.4)
          .fromTo('.hero__sub, .hero__cta', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1 }, 0.6)
          .fromTo('.hero__meta li', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06 }, 0.7)

        // A language switch rebuilds this; the entrance only plays the first time.
        let alive = true
        introReady.then(() => {
          if (!alive) return
          if (entrancePlayed) intro.progress(1)
          else {
            entrancePlayed = true
            intro.play()
          }
        })

        /* Leaving the hero: the sentence lifts away faster than the name. */
        gsap.to('.hero__top', {
          yPercent: -18,
          autoAlpha: 0.15,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 30%', scrub: true },
        })

        return () => {
          alive = false
          lead.revert()
        }
      })
    },
    { scope: rootRef, dependencies: [t.locale], revertOnUpdate: true },
  )

  const toContact = (e: MouseEvent) => {
    e.preventDefault()
    scrollToId('contato')
  }

  return (
    <section ref={rootRef} id="top" className="hero" aria-labelledby="hero-title" data-weight-field>
      <DotField />
      <div className="hero__top">
        <div className="hero__statement">
          <p className="sr-only">
            {h.lead} {h.objects.join(' ')}
          </p>
          <p className="hero__lead" aria-hidden="true">
            <Words text={h.lead} />
          </p>
          <p className="hero__rotator" aria-hidden="true">
            {h.objects.map((o) => (
              <span key={o} className="hero__object">
                {o}
              </span>
            ))}
          </p>
        </div>

        <div className="hero__side">
          <p className="hero__sub">{h.sub}</p>
          <Magnetic className="hero__cta" strength={0.4}>
            <a href="#contato" onClick={toContact} className="btn-round btn-round--accent">
              <span data-magnetic-label className="btn-round__label">
                {h.cta}
              </span>
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="hero__bottom">
        <ul className="hero__meta">
          <li>{h.role}</li>
          <li>
            <span className="status-dot" aria-hidden="true" />
            {h.now}
          </li>
          <li>{h.based}</li>
        </ul>

        <WeightName as="h1" id="hero-title" className="hero__name" text={profile.name} />
      </div>
    </section>
  )
}
