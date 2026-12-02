import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../motion/gsap'
import { MQ } from '../../motion/tokens'
import { useLang } from '../../hooks/useLang'
import { systemDiagram } from '../../content/profile'
import { Window } from '../ui/Window'
import styles from './System.module.css'

const PIN = '(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'
const W = 128
const H = 56

/**
 * Signature scene. On desktop it pins and each scroll step draws one decision: the wire redraws in
 * steps, the current service inverts, earlier ones stay outlined. Then packets hop through the system.
 */
export function System() {
  const { t } = useLang()
  const root = useRef(null)
  const steps = t.system.steps

  useGSAP(
    () => {
      const section = root.current
      const setStep = (active, done = false) => {
        section.dataset.done = String(done)
        section.querySelectorAll('[data-step]').forEach((el) => {
          const s = Number(el.dataset.step)
          el.dataset.state = s < active || done ? 'on' : s === active ? 'now' : 'off'
        })
      }

      const packets = () => {
        const tl = gsap.timeline({ paused: true })
        gsap.utils.toArray('[data-packet]', section).forEach((dot) => {
          const path = section.querySelector(`[data-edge="${dot.dataset.packet}"]`)
          tl.add(
            gsap
              .timeline({ repeat: -1, repeatDelay: gsap.utils.random(0.3, 1.4) })
              .set(dot, { visibility: 'visible' })
              .to(dot, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, duration: 1.1, ease: 'steps(10)' })
              .set(dot, { visibility: 'hidden' }),
            gsap.utils.random(0, 1.2),
          )
        })
        ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => tl.paused(!self.isActive),
        })
        return tl
      }

      const mm = gsap.matchMedia()
      mm.add(PIN, () => {
        section.dataset.mode = 'pinned'
        setStep(0)
        packets()
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: `+=${steps.length * 75}%`,
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress * steps.length
              setStep(Math.min(steps.length - 1, Math.floor(p)), self.progress > 0.97)
            },
          },
        })
        steps.forEach((_, s) => {
          tl.from(`[data-edge][data-step="${s}"]`, { drawSVG: 0, duration: 0.6, ease: 'steps(8)' }, s + 0.1)
        })
        tl.to({}, { duration: 0.4 })
        return () => {
          delete section.dataset.mode
        }
      })
      mm.add(`not all and ${PIN}`, () => {
        setStep(steps.length, true)
        if (window.matchMedia(MQ.motion).matches) packets()
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="sistema" className={styles.system} data-scene="sistema">
      <div className="container">
        <Window title={t.windows.system} bodyClassName={styles.body}>
          <div className={styles.text}>
            <h2 className={styles.title} data-type>
              {t.system.title}
            </h2>
            <p className={styles.intro} data-appear>
              {t.system.intro}
            </p>
            <ol className={styles.steps}>
              {steps.map((s, i) => (
                <li key={s.title} className={styles.step} data-step={i} data-appear>
                  <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className={styles.stepTitle}>{s.title}</h3>
                    <p className={styles.stepText}>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <figure className={styles.figure}>
            <svg viewBox="0 0 880 520" className={styles.svg} role="img" aria-label={t.system.title}>
              {systemDiagram.edges.map((e) => (
                <path key={e.id} d={e.d} data-edge={e.id} data-step={e.step} className={styles.edge} />
              ))}
              {systemDiagram.edges.map((e) => (
                <text
                  key={e.id}
                  x={e.lx}
                  y={e.ly}
                  textAnchor={e.anchor || 'middle'}
                  data-step={e.step}
                  className={styles.edgeLabel}
                >
                  {e.label}
                </text>
              ))}
              {systemDiagram.nodes.map((n) => (
                <g key={n.id} data-step={n.step} className={styles.node}>
                  <rect x={n.x - W / 2} y={n.y - H / 2} width={W} height={H} rx="6" />
                  <text x={n.x} y={n.y - 2} textAnchor="middle" className={styles.nodeName}>
                    {t.system.nodes[n.id]}
                  </text>
                  <text x={n.x} y={n.y + 15} textAnchor="middle" className={styles.nodeSub}>
                    {n.sub}
                  </text>
                </g>
              ))}
              <g className={styles.packets}>
                {systemDiagram.edges.map((e) => (
                  <rect key={e.id} x="0" y="0" width="9" height="9" data-packet={e.id} className={styles.packet} />
                ))}
              </g>
            </svg>
            <figcaption className={styles.caption}>{t.system.caption}</figcaption>
          </figure>
        </Window>
      </div>
    </section>
  )
}
