import { useMemo, useRef } from 'react'
import world from '../content/world-map.json'
import type { PlaceId } from '../content/site'
import { useLang } from '../lib/i18n'
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap'
import { RevealText } from './motion/RevealText'

type Point = { x: number; y: number }

const DOT = 0.3
const PLACES: PlaceId[] = ['saoPaulo', 'beijing', 'santiago', 'santoDomingo']
/** Which story step lights each place, and how wide its glow of dots is (map units). */
const STEP_OF: Record<PlaceId, number> = { saoPaulo: 0, beijing: 1, santiago: 2, santoDomingo: 2 }
const GLOW: Record<PlaceId, number> = { saoPaulo: 8, beijing: 9, santiago: 4, santoDomingo: 2.4 }
/** Label side, so neighbouring pins never stack their tags. */
const SIDE: Record<PlaceId, 'left' | 'right'> = {
  saoPaulo: 'right',
  beijing: 'right',
  santiago: 'left',
  santoDomingo: 'left',
}
const ARCS: PlaceId[] = ['beijing', 'santiago', 'santoDomingo']

const pins = world.pins as Record<PlaceId, Point>
const points = world.points as [number, number][]

const dotsPath = (pts: [number, number][]) =>
  pts.map(([x, y]) => `M${x - DOT} ${y}a${DOT} ${DOT} 0 1 0 ${2 * DOT} 0a${DOT} ${DOT} 0 1 0 ${-2 * DOT} 0`).join('')

/** A quadratic arc that bows away from the straight line, always upward (or left when vertical). */
function arc(a: Point, b: Point) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const dist = Math.hypot(dx, dy)
  let nx = -dy / dist
  let ny = dx / dist
  if (ny > 0 || (Math.abs(ny) < 0.2 && nx > 0)) {
    nx = -nx
    ny = -ny
  }
  const bow = Math.min(dist * 0.32, 16)
  const cx = (a.x + b.x) / 2 + nx * bow
  const cy = (a.y + b.y) / 2 + ny * bow
  return `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`
}

export function Reach() {
  const { t } = useLang()
  const r = t.reach
  const rootRef = useRef<HTMLElement>(null)

  const geometry = useMemo(() => {
    const glow = {} as Record<PlaceId, string>
    PLACES.forEach((id) => {
      const p = pins[id]
      glow[id] = dotsPath(points.filter(([x, y]) => Math.hypot(x - p.x, y - p.y) <= GLOW[id]))
    })
    return {
      base: dotsPath(points),
      glow,
      arcs: ARCS.map((id) => ({ id, d: arc(pins.saoPaulo, pins[id]) })),
    }
  }, [])

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return

      /* Desktop: pinned; scrolling sends the work out from São Paulo, one region at a time. */
      gsap.matchMedia().add(`(min-width: 900px) and ${MOTION_OK}`, () => {
        root.classList.add('is-live')
        const q = gsap.utils.selector(root)
        const steps = q('.reach__step')
        const bars = q('.reach__bar i')

        q<SVGPathElement>('.reach__arc').forEach((path) => {
          const len = path.getTotalLength()
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
        })
        gsap.set(q('.reach__glow'), { opacity: 0 })
        // labels only fade: their transform positions them beside the pin and must stay untouched
        gsap.set(q('.reach__label'), { autoAlpha: 0 })
        gsap.set(q('.reach__comet'), { autoAlpha: 0 })
        PLACES.forEach((id) => gsap.set(q(`[data-pin="${id}"]`), { scale: 0, svgOrigin: `${pins[id].x} ${pins[id].y}` }))
        gsap.set(steps, { autoAlpha: 0, yPercent: 30 })
        gsap.set(steps[0], { autoAlpha: 1, yPercent: 0 })
        gsap.set(bars, { scaleX: 0 })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: '+=300%',
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        const arrive = (id: PlaceId, at: number) => {
          tl.to(q(`[data-pin="${id}"]`), { scale: 1, duration: 0.2, ease: 'back.out(2.5)' }, at)
          tl.to(q(`[data-glow="${id}"]`), { opacity: 1, duration: 0.3 }, at)
          tl.to(q(`[data-label="${id}"]`), { autoAlpha: 1, duration: 0.2 }, at + 0.05)
        }

        for (let s = 0; s < 4; s++) {
          if (s > 0) {
            tl.to(steps[s - 1], { autoAlpha: 0, yPercent: -30, duration: 0.25 }, s)
            tl.to(steps[s], { autoAlpha: 1, yPercent: 0, duration: 0.25 }, s + 0.15)
          }
          tl.to(bars[s], { scaleX: 1, duration: 1 }, s)
        }

        arrive('saoPaulo', 0.1)
        ARCS.forEach((id) => {
          const at = STEP_OF[id]
          const arcEl = root.querySelector<SVGPathElement>(`[data-arc="${id}"]`)
          if (!arcEl) return
          const comet = q(`[data-comet="${id}"]`)
          tl.to(arcEl, { strokeDashoffset: 0, duration: 0.75, ease: 'power1.inOut' }, at)
          tl.set(comet, { autoAlpha: 1 }, at)
          tl.to(comet, { motionPath: { path: arcEl }, duration: 0.75, ease: 'power1.inOut' }, at)
          tl.to(comet, { autoAlpha: 0, duration: 0.05 }, at + 0.75)
          arrive(id, at + 0.72)
        })
        tl.to({}, { duration: 0.3 }, 4)

        return () => root.classList.remove('is-live')
      })
    },
    { scope: rootRef, dependencies: [t.locale], revertOnUpdate: true },
  )

  return (
    <section ref={rootRef} className="reach" aria-labelledby="reach-title">
      <div className="reach__inner">
        <div className="reach__text">
          <RevealText as="h2" id="reach-title" className="reach__title">
            {r.title}
          </RevealText>
          <ol className="reach__steps">
            {r.steps.map((s) => (
              <li key={s.title} className="reach__step">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="reach__bar" aria-hidden="true">
            {r.steps.map((s) => (
              <span key={s.title}>
                <i />
              </span>
            ))}
          </div>
        </div>

        <div className="reach__canvas">
          <div className="reach__map">
            <svg
              className="reach__svg"
              viewBox={`0 0 ${world.width} ${world.height}`}
              role="img"
              aria-label={PLACES.map((id) => r.places[id].name).join(', ')}
            >
              <path className="reach__dots" d={geometry.base} />
              {PLACES.map((id) => (
                <path key={id} className="reach__glow" data-glow={id} d={geometry.glow[id]} />
              ))}
              {geometry.arcs.map((a) => (
                <path key={a.id} className="reach__arc" data-arc={a.id} d={a.d} />
              ))}
              {geometry.arcs.map((a) => (
                <circle key={a.id} className="reach__comet" data-comet={a.id} r={0.75} cx={0} cy={0} />
              ))}
              {PLACES.map((id) => (
                <g key={id} className="reach__pin" data-pin={id}>
                  <circle className="reach__pulse" cx={pins[id].x} cy={pins[id].y} r={1.1} />
                  <circle className="reach__dot" cx={pins[id].x} cy={pins[id].y} r={0.9} />
                </g>
              ))}
            </svg>
            {PLACES.map((id) => (
              <span
                key={id}
                className={`reach__label reach__label--${SIDE[id]}`}
                data-label={id}
                style={{ left: `${(pins[id].x / world.width) * 100}%`, top: `${(pins[id].y / world.height) * 100}%` }}
                aria-hidden="true"
              >
                <strong>{r.places[id].name}</strong>
                <span>{r.places[id].tag}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
