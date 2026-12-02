import { useEffect, useRef, useState } from 'react'
import type { PlaceId } from '../content/site'
import { useLang } from '../lib/i18n'
import { gsap, useGSAP, FINE_POINTER, MOTION_OK } from '../lib/gsap'
import { ARCS, PLACES, createGlobe, createGlobeState, kmFromBase, type Globe } from '../lib/globe'
import { RevealText } from './motion/RevealText'

/** Preferred label side, so neighbouring pins never stack their tags (flipped when it would leave the screen). */
const SIDE: Record<PlaceId, 'left' | 'right'> = {
  saoPaulo: 'right',
  beijing: 'right',
  santiago: 'left',
  santoDomingo: 'left',
}

const KM = Object.fromEntries(ARCS.map((id) => [id, kmFromBase(id)])) as Record<(typeof ARCS)[number], number>

/** ~5.8k land dots live in /public and are fetched once, after the page is idle. */
let dotsCache: Promise<number[]> | null = null
const loadDots = () =>
  (dotsCache ??= fetch('/globe-dots.json')
    .then((r) => (r.ok ? (r.json() as Promise<number[]>) : Promise.reject(new Error(String(r.status)))))
    .catch(() => {
      dotsCache = null
      return []
    }))

function useGlobeDots() {
  const [dots, setDots] = useState<number[] | null>(null)
  useEffect(() => {
    let alive = true
    const start = () => loadDots().then((d) => alive && setDots(d))
    const idle = window.requestIdleCallback?.(start, { timeout: 1500 }) ?? window.setTimeout(start, 300)
    return () => {
      alive = false
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [])
  return dots
}

export function Reach() {
  const { t } = useLang()
  const r = t.reach
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const coordsRef = useRef<HTMLParagraphElement>(null)
  const kmRef = useRef<HTMLSpanElement>(null)
  const globeRef = useRef<Globe | null>(null)
  const [state] = useState(createGlobeState)
  const dots = useGlobeDots()
  const dotsRef = useRef<number[] | null>(null)
  const kmText = (n: number) => new Intl.NumberFormat(t.locale, { maximumFractionDigits: 0 }).format(Math.round(n))

  /* The renderer draws while the globe is on screen, from whatever the state says. */
  useEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    const labels = Object.fromEntries(
      PLACES.map((id) => [id, stage.querySelector<HTMLElement>(`[data-label="${id}"]`)]),
    )
    const deg = new Intl.NumberFormat(t.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    const km = new Intl.NumberFormat(t.locale, { maximumFractionDigits: 0 })
    const [N, S, E, W] = r.compass
    let lastCoords = ''
    let lastKm = ''

    const globe = createGlobe(canvas, state, {
      labels,
      onFrame: (lat, lng) => {
        const wrapped = ((((lng + 180) % 360) + 360) % 360) - 180
        const coords = `${deg.format(Math.abs(lat))}° ${lat >= 0 ? N : S}  ${deg.format(Math.abs(wrapped))}° ${wrapped >= 0 ? E : W}`
        if (coords !== lastCoords && coordsRef.current) coordsRef.current.textContent = lastCoords = coords
        // how far the data has gone so far: the longest route drawn, counted as it is drawn
        const far = Math.max(...ARCS.map((id) => state.draw[id] * KM[id]))
        const value = km.format(Math.round(far))
        if (value !== lastKm && kmRef.current) kmRef.current.textContent = lastKm = value
      },
    })
    if (!globe) return
    globeRef.current = globe
    globe.resize()
    if (dotsRef.current) globe.setDots(dotsRef.current)

    const ro = new ResizeObserver(() => globe.resize())
    ro.observe(stage)
    const tick = (time: number) => globe.render(time)
    let running = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting === running) return
        running = entry.isIntersecting
        if (running) gsap.ticker.add(tick)
        else gsap.ticker.remove(tick)
      },
      { rootMargin: '160px 0px' },
    )
    io.observe(stage)
    return () => {
      io.disconnect()
      ro.disconnect()
      gsap.ticker.remove(tick)
      globeRef.current = null
    }
  }, [state, t.locale, r.compass])

  useEffect(() => {
    dotsRef.current = dots
    if (dots) globeRef.current?.setDots(dots)
  }, [dots])

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const s = state
      const settle = (view: { lat: number; lng: number; spin: number }) => {
        Object.assign(s, view, { zoom: 1, tiltLat: 0, tiltLng: 0 })
        ARCS.forEach((id) => (s.draw[id] = 1))
        PLACES.forEach((id) => (s.lit[id] = 1))
        globeRef.current?.invalidate()
      }

      gsap.matchMedia().add({ wide: '(min-width: 900px)', motion: MOTION_OK, fine: FINE_POINTER }, (ctx) => {
        const { wide, motion, fine } = ctx.conditions as { wide: boolean; motion: boolean; fine: boolean }
        s.motion = motion

        // Reduced motion: one still frame, every route drawn, the Americas facing the reader.
        if (!motion) return settle({ lat: 4, lng: -42, spin: 0 })
        // Phones: no pinning; the globe turns slowly on its own with all the routes live.
        if (!wide) return settle({ lat: -6, lng: -60, spin: 7 })

        /* Desktop: pinned. Scrolling turns the planet almost a full revolution, from São Paulo
           east to Beijing and on across the Pacific to the CALA region, drawing each route. */
        root.classList.add('is-live')
        const q = gsap.utils.selector(root)
        const steps = q('.reach__step')
        const bars = q('.reach__bar i')
        Object.assign(s, { lat: -14, lng: -47, zoom: 1.06, spin: 0 })
        ARCS.forEach((id) => (s.draw[id] = 0))
        PLACES.forEach((id) => (s.lit[id] = 0))
        gsap.set(steps, { autoAlpha: 0, yPercent: 30 })
        gsap.set(steps[0], { autoAlpha: 1, yPercent: 0 })
        gsap.set(bars, { scaleX: 0 })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: '+=320%',
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
          },
        })

        for (let i = 0; i < 4; i++) {
          if (i > 0) {
            tl.to(steps[i - 1], { autoAlpha: 0, yPercent: -30, duration: 0.25 }, i)
            tl.to(steps[i], { autoAlpha: 1, yPercent: 0, duration: 0.25 }, i + 0.15)
          }
          tl.to(bars[i], { scaleX: 1, duration: 1 }, i)
        }

        tl.to(s.lit, { saoPaulo: 1, duration: 0.3, ease: 'power2.out' }, 0.05)
          // to China: the route leaves São Paulo north-east and the globe follows it round
          .to(s, { lng: 112, lat: 30, zoom: 1, duration: 1.15, ease: 'power2.inOut' }, 0.55)
          .to(s.draw, { beijing: 1, duration: 1.05, ease: 'power1.inOut' }, 0.6)
          .to(s.lit, { beijing: 1, duration: 0.3, ease: 'power2.out' }, 1.55)
          // on across the Pacific to Chile and the Dominican Republic
          .to(s, { lng: 290, lat: -6, duration: 1.15, ease: 'power2.inOut' }, 1.9)
          .to(s.draw, { santiago: 1, duration: 0.55, ease: 'power1.inOut' }, 2.45)
          .to(s.draw, { santoDomingo: 1, duration: 0.6, ease: 'power1.inOut' }, 2.55)
          .to(s.lit, { santiago: 1, duration: 0.3, ease: 'power2.out' }, 2.95)
          .to(s.lit, { santoDomingo: 1, duration: 0.3, ease: 'power2.out' }, 3.1)
          // step back: the whole network, the long route vanishing over the horizon
          .to(s, { lng: 318, lat: 8, zoom: 0.92, duration: 0.9, ease: 'power2.inOut' }, 3.15)
          .to({}, { duration: 0.3 }, 4)

        /* With a mouse, the globe leans a few degrees toward the cursor. */
        if (!fine) return () => root.classList.remove('is-live')
        const latTo = gsap.quickTo(s, 'tiltLat', { duration: 1.2, ease: 'power3.out' })
        const lngTo = gsap.quickTo(s, 'tiltLng', { duration: 1.2, ease: 'power3.out' })
        const lean = (e: PointerEvent) => {
          lngTo((e.clientX / window.innerWidth - 0.5) * -14)
          latTo((e.clientY / window.innerHeight - 0.5) * 9)
        }
        root.addEventListener('pointermove', lean)
        return () => {
          root.removeEventListener('pointermove', lean)
          root.classList.remove('is-live')
          Object.assign(s, { tiltLat: 0, tiltLng: 0 })
        }
      })
    },
    { scope: rootRef },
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
          <div ref={stageRef} className="globe">
            <canvas
              ref={canvasRef}
              className="globe__canvas"
              role="img"
              aria-label={`${r.globe}: ${ARCS.map((id) => `${r.places[id].name} (${kmText(KM[id])} km)`).join(', ')}`}
            />
            {PLACES.map((id) => (
              <span key={id} className="globe__label" data-label={id} data-side={SIDE[id]} aria-hidden="true">
                <span className={`reach__label reach__label--${SIDE[id]}`}>
                  <strong>{r.places[id].name}</strong>
                  <span>{r.places[id].tag}</span>
                </span>
              </span>
            ))}
            {/* live readouts; the canvas label already carries the same facts for screen readers */}
            <div className="globe__hud" aria-hidden="true">
              <p className="globe__distance">
                <span className="globe__hud-label">{r.distance}</span>
                <span className="globe__hud-value">
                  <span ref={kmRef} /> km
                </span>
              </p>
              <p className="globe__coords" ref={coordsRef} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
