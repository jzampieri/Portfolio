import type { PlaceId } from '../content/site'

/**
 * A dotted globe drawn on a 2D canvas: land as an even lattice of dots on a sphere seen in
 * orthographic projection, great-circle routes lifted off the surface from São Paulo, and pins
 * with HTML labels that follow the turn. Everything is driven by a plain state object, so a
 * scroll timeline (or a slow spin, or nothing at all) decides what the frame shows.
 */

export type ArcId = Exclude<PlaceId, 'saoPaulo'>
type Vec = [number, number, number]
type RGB = [number, number, number]

const RAD = Math.PI / 180
const EARTH_KM = 6371

export const PLACES: PlaceId[] = ['saoPaulo', 'beijing', 'santiago', 'santoDomingo']
export const ARCS: ArcId[] = ['beijing', 'santiago', 'santoDomingo']

const COORDS: Record<PlaceId, [number, number]> = {
  saoPaulo: [-23.55, -46.63],
  beijing: [39.9, 116.4],
  santiago: [-33.45, -70.67],
  santoDomingo: [18.49, -69.93],
}

/** Angular radius (degrees) of the patch of land that lights up around each place. */
const GLOW: Record<PlaceId, number> = { saoPaulo: 7, beijing: 8.5, santiago: 4, santoDomingo: 3 }

const toVec = (lat: number, lng: number): Vec => {
  const p = lat * RAD
  const l = lng * RAD
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]
}
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const angle = (a: Vec, b: Vec) => Math.acos(Math.min(1, Math.max(-1, dot(a, b))))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const smooth = (lo: number, hi: number, v: number) => {
  const x = clamp((v - lo) / (hi - lo), 0, 1)
  return x * x * (3 - 2 * x)
}
/** Overshoots a little and settles: pins pop in rather than fade. */
const pop = (x: number) => (x >= 1 ? 1 : 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2)

const PLACE_VEC = Object.fromEntries(PLACES.map((id) => [id, toVec(...COORDS[id])])) as Record<PlaceId, Vec>

/** Great-circle distance from São Paulo, in km. */
export const kmFromBase = (id: PlaceId) => angle(PLACE_VEC.saoPaulo, PLACE_VEC[id]) * EARTH_KM

export interface GlobeState {
  /** the point of the globe facing the viewer */
  lat: number
  lng: number
  zoom: number
  /** a small lean toward the cursor, added on top of the view */
  tiltLat: number
  tiltLng: number
  /** degrees per second of idle spin */
  spin: number
  /** how much of each route from São Paulo is drawn, 0..1 */
  draw: Record<ArcId, number>
  /** how lit each place is, 0..1 */
  lit: Record<PlaceId, number>
  /** pins pulse and packets flow along finished routes; off for reduced motion */
  motion: boolean
}

export const createGlobeState = (): GlobeState => ({
  lat: 4,
  lng: -42,
  zoom: 1,
  tiltLat: 0,
  tiltLng: 0,
  spin: 0,
  draw: { beijing: 1, santiago: 1, santoDomingo: 1 },
  lit: { saoPaulo: 1, beijing: 1, santiago: 1, santoDomingo: 1 },
  motion: false,
})

const SAMPLES = 128

type Arc = { pts: Float32Array; period: number }

/** São Paulo to a place along the great circle, bowed off the surface: longer routes fly higher. */
function buildArc(to: ArcId): Arc {
  const a = PLACE_VEC.saoPaulo
  const b = PLACE_VEC[to]
  const om = angle(a, b)
  const so = Math.sin(om)
  const lift = 0.035 + 0.22 * (om / Math.PI)
  const pts = new Float32Array((SAMPLES + 1) * 3)
  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES
    const w1 = Math.sin((1 - t) * om) / so
    const w2 = Math.sin(t * om) / so
    const h = 1 + lift * Math.sin(Math.PI * t)
    pts[i * 3] = (a[0] * w1 + b[0] * w2) * h
    pts[i * 3 + 1] = (a[1] * w1 + b[1] * w2) * h
    pts[i * 3 + 2] = (a[2] * w1 + b[2] * w2) * h
  }
  // packets cross a long route slower, so their speed over the ground stays about the same
  return { pts, period: 1.5 + 3.2 * (om / Math.PI) }
}

const parse = (value: string, fallback: RGB): RGB => {
  const hex = value.trim().replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return fallback
  const n = parseInt(hex, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${a})`
const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
]

interface Options {
  labels: Partial<Record<PlaceId, HTMLElement | null>>
  /** called after each drawn frame with the point facing the viewer */
  onFrame?: (lat: number, lng: number) => void
}

export type Globe = NonNullable<ReturnType<typeof createGlobe>>

export function createGlobe(canvas: HTMLCanvasElement, state: GlobeState, options: Options) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const css = getComputedStyle(document.documentElement)
  const INK = parse(css.getPropertyValue('--ink'), [15, 15, 15])
  const ACCENT = parse(css.getPropertyValue('--accent'), [52, 67, 224])
  const BG = parse(css.getPropertyValue('--bg'), [238, 238, 236])
  const LIGHT = mix(BG, [255, 255, 255], 0.65)
  const SHADE = mix(BG, INK, 0.075)

  const arcs = Object.fromEntries(ARCS.map((id) => [id, buildArc(id)])) as Record<ArcId, Arc>
  const placeIndex = new Map(PLACES.map((id, i) => [id, i]))

  let w = 0
  let h = 0
  let dpr = 1
  let count = 0
  let pos = new Float32Array(0)
  let near = new Int8Array(0)
  let weight = new Float32Array(0)
  let sx = new Float32Array(0)
  let sy = new Float32Array(0)
  let sd = new Float32Array(0)
  let lastKey = ''
  const labelCache = new Map<HTMLElement, string>()
  /** labels may reach past the globe into the page margin, never past the edge of the screen */
  let bounds = { min: -Infinity, max: Infinity }
  const labelWidth = new Map<HTMLElement, number>()

  function resize() {
    const rect = canvas.getBoundingClientRect()
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = rect.width
    h = rect.height
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    bounds = { min: -rect.left + 8, max: window.innerWidth - rect.left - 8 }
    labelWidth.clear()
    labelCache.clear()
    lastKey = ''
  }

  /** Flat [lat, lng, ...] land dots. Each remembers the place it sits near, for the glow. */
  function setDots(flat: ArrayLike<number>) {
    count = Math.floor(flat.length / 2)
    pos = new Float32Array(count * 3)
    near = new Int8Array(count).fill(-1)
    weight = new Float32Array(count)
    sx = new Float32Array(count)
    sy = new Float32Array(count)
    sd = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const v = toVec(flat[i * 2], flat[i * 2 + 1])
      pos.set(v, i * 3)
      for (const id of PLACES) {
        const d = angle(v, PLACE_VEC[id]) / RAD
        const reach = GLOW[id]
        if (d < reach && 1 - d / reach > weight[i]) {
          near[i] = placeIndex.get(id) ?? -1
          weight[i] = 1 - d / reach
        }
      }
    }
    lastKey = ''
  }

  function render(time: number) {
    if (!w || !h) return
    const s = state
    const lat = clamp(s.lat + s.tiltLat, -75, 75)
    const lng = s.lng + s.tiltLng + time * s.spin
    const key = [
      lat.toFixed(3),
      lng.toFixed(3),
      s.zoom.toFixed(4),
      ARCS.map((id) => s.draw[id].toFixed(4)).join(),
      PLACES.map((id) => s.lit[id].toFixed(3)).join(),
      count,
      w,
      h,
    ].join('|')
    // with nothing moving on its own, an unchanged view is not drawn again
    if (!s.motion && key === lastKey) return
    lastKey = key

    const p0 = lat * RAD
    const l0 = lng * RAD
    const c: Vec = [Math.cos(p0) * Math.cos(l0), Math.cos(p0) * Math.sin(l0), Math.sin(p0)]
    const e: Vec = [-Math.sin(l0), Math.cos(l0), 0]
    const n: Vec = [-Math.sin(p0) * Math.cos(l0), -Math.sin(p0) * Math.sin(l0), Math.cos(p0)]
    const R = Math.min(w, h) * 0.38 * s.zoom
    const cx = w / 2
    const cy = h / 2
    const k = clamp(R / 290, 0.55, 1.15)

    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx!.clearRect(0, 0, w, h)
    const g = ctx!

    // atmosphere: a faint accent haze just outside the rim
    const halo = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.18)
    halo.addColorStop(0, rgba(ACCENT, 0.07))
    halo.addColorStop(1, rgba(ACCENT, 0))
    g.fillStyle = halo
    g.beginPath()
    g.arc(cx, cy, R * 1.18, 0, Math.PI * 2)
    g.fill()

    // the body: lit from the upper left
    const body = g.createRadialGradient(cx - R * 0.38, cy - R * 0.46, 0, cx, cy, R * 1.05)
    body.addColorStop(0, rgba(LIGHT, 1))
    body.addColorStop(1, rgba(SHADE, 1))
    g.fillStyle = body
    g.beginPath()
    g.arc(cx, cy, R, 0, Math.PI * 2)
    g.fill()

    // project every dot once
    for (let i = 0; i < count; i++) {
      const x = pos[i * 3]
      const y = pos[i * 3 + 1]
      const z = pos[i * 3 + 2]
      sx[i] = cx + R * (x * e[0] + y * e[1])
      sy[i] = cy - R * (x * n[0] + y * n[1] + z * n[2])
      sd[i] = x * c[0] + y * c[1] + z * c[2]
    }

    // the far side, seen through the globe: barely there, but it gives the sphere its depth
    g.fillStyle = rgba(INK, 0.045)
    g.beginPath()
    const rb = 0.75 * k
    for (let i = 0; i < count; i++) {
      if (sd[i] >= 0) continue
      g.moveTo(sx[i] + rb, sy[i])
      g.arc(sx[i], sy[i], rb, 0, Math.PI * 2)
    }
    g.fill()

    // the near side, darker and larger toward the middle
    const BUCKET_ALPHA = [0.12, 0.21, 0.31, 0.42]
    for (let b = 0; b < 4; b++) {
      g.fillStyle = rgba(INK, BUCKET_ALPHA[b])
      g.beginPath()
      for (let i = 0; i < count; i++) {
        const d = sd[i]
        if (d < 0 || Math.min(3, Math.floor(d * 4)) !== b) continue
        const r = (0.5 + 0.9 * d) * k
        g.moveTo(sx[i] + r, sy[i])
        g.arc(sx[i], sy[i], r, 0, Math.PI * 2)
      }
      g.fill()
    }

    // land around a lit place takes the accent
    for (let b = 1; b <= 4; b++) {
      g.fillStyle = rgba(ACCENT, b / 4)
      g.beginPath()
      for (let i = 0; i < count; i++) {
        const p = near[i]
        if (p < 0 || sd[i] < 0) continue
        const a = s.lit[PLACES[p]] * weight[i] ** 0.6 * smooth(0, 0.25, sd[i])
        if (Math.ceil(a * 4) !== b) continue
        const r = (0.6 + 0.95 * sd[i]) * k
        g.moveTo(sx[i] + r, sy[i])
        g.arc(sx[i], sy[i], r, 0, Math.PI * 2)
      }
      g.fill()
    }

    // a point of a route, or null when the globe hides it
    const project = (pts: Float32Array, t: number) => {
      const f = t * SAMPLES
      const i = Math.min(SAMPLES - 1, Math.floor(f))
      const u = f - i
      const x = pts[i * 3] + (pts[i * 3 + 3] - pts[i * 3]) * u
      const y = pts[i * 3 + 1] + (pts[i * 3 + 4] - pts[i * 3 + 1]) * u
      const z = pts[i * 3 + 2] + (pts[i * 3 + 5] - pts[i * 3 + 2]) * u
      const px = cx + R * (x * e[0] + y * e[1])
      const py = cy - R * (x * n[0] + y * n[1] + z * n[2])
      const depth = x * c[0] + y * c[1] + z * c[2]
      const hidden = depth < 0 && (px - cx) ** 2 + (py - cy) ** 2 < R * R
      return hidden ? null : { x: px, y: py }
    }

    const strokeRoute = (pts: Float32Array, from: number, to: number, width: number, color: string) => {
      g.strokeStyle = color
      g.lineWidth = width
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.beginPath()
      let pen = false
      const steps = Math.max(2, Math.ceil((to - from) * SAMPLES))
      for (let j = 0; j <= steps; j++) {
        const pt = project(pts, from + ((to - from) * j) / steps)
        if (!pt) {
          pen = false
          continue
        }
        if (pen) g.lineTo(pt.x, pt.y)
        else g.moveTo(pt.x, pt.y)
        pen = true
      }
      g.stroke()
    }

    const glowDot = (x: number, y: number, r: number, alpha: number) => {
      const glow = g.createRadialGradient(x, y, 0, x, y, r * 5)
      glow.addColorStop(0, rgba(ACCENT, 0.4 * alpha))
      glow.addColorStop(1, rgba(ACCENT, 0))
      g.fillStyle = glow
      g.beginPath()
      g.arc(x, y, r * 5, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = rgba(ACCENT, alpha)
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = rgba(LIGHT, alpha)
      g.beginPath()
      g.arc(x, y, r * 0.42, 0, Math.PI * 2)
      g.fill()
    }

    for (const id of ARCS) {
      const amount = s.draw[id]
      if (amount <= 0) continue
      const arc = arcs[id]
      strokeRoute(arc.pts, 0, amount, 1.5 * k + 0.3, rgba(ACCENT, 0.85))

      if (amount < 1) {
        // the head of a route still being drawn
        const head = project(arc.pts, amount)
        if (head) glowDot(head.x, head.y, 3 * k + 0.6, 1)
      } else if (s.motion) {
        // finished routes carry traffic both ways
        for (let p = 0; p < 2; p++) {
          const phase = (time / arc.period + p * 0.5) % 1
          const t = p === 0 ? phase : 1 - phase
          const alpha = Math.sin(Math.PI * t) ** 0.7
          const tail = p === 0 ? Math.max(0, t - 0.07) : Math.min(1, t + 0.07)
          strokeRoute(arc.pts, Math.min(t, tail), Math.max(t, tail), 2.6 * k + 0.4, rgba(ACCENT, 0.5 * alpha))
          const pt = project(arc.pts, t)
          if (pt) glowDot(pt.x, pt.y, 2.2 * k + 0.5, alpha)
        }
      }
    }

    // pins, and their labels in the page
    PLACES.forEach((id, i) => {
      const v = PLACE_VEC[id]
      const px = cx + R * (v[0] * e[0] + v[1] * e[1])
      const py = cy - R * (v[0] * n[0] + v[1] * n[1] + v[2] * n[2])
      const depth = dot(v, c)
      const shown = s.lit[id] * smooth(0.02, 0.22, depth)

      if (shown > 0.001) {
        const r = (3.4 * k + 0.8) * pop(s.lit[id])
        if (s.motion) {
          const phase = (time * 0.45 + i * 0.27) % 1
          g.strokeStyle = rgba(ACCENT, 0.55 * (1 - phase) * shown)
          g.lineWidth = 1.2
          g.beginPath()
          g.arc(px, py, r + phase * 22 * k, 0, Math.PI * 2)
          g.stroke()
        }
        g.fillStyle = rgba(ACCENT, shown)
        g.strokeStyle = rgba(BG, shown)
        g.lineWidth = 2
        g.beginPath()
        g.arc(px, py, r, 0, Math.PI * 2)
        g.fill()
        g.stroke()
      }

      const label = options.labels[id]
      const pill = label?.firstElementChild as HTMLElement | null
      if (!label || !pill) return
      const opacity = shown < 0.01 ? 0 : Math.round(shown * 100) / 100
      const next = `${Math.round(px * 2) / 2},${Math.round(py * 2) / 2},${opacity}`
      if (labelCache.get(label) === next) return
      labelCache.set(label, next)
      // a label that would run off the screen moves to the other side of its pin
      if (opacity) {
        let width = labelWidth.get(pill)
        if (width === undefined) labelWidth.set(pill, (width = pill.offsetWidth))
        const prefersLeft = label.dataset.side === 'left'
        const left = prefersLeft ? px - 16 - width >= bounds.min : px + 16 + width > bounds.max
        pill.classList.toggle('reach__label--left', left)
        pill.classList.toggle('reach__label--right', !left)
      }
      label.style.transform = `translate3d(${px}px, ${py}px, 0)`
      label.style.opacity = String(opacity)
      label.style.visibility = opacity ? 'visible' : 'hidden'
    })

    // a hairline rim keeps the edge crisp against the page
    g.strokeStyle = rgba(INK, 0.08)
    g.lineWidth = 1
    g.beginPath()
    g.arc(cx, cy, R, 0, Math.PI * 2)
    g.stroke()

    options.onFrame?.(lat, lng)
  }

  return {
    resize,
    setDots,
    render,
    /** draw the next frame even if the view did not change */
    invalidate: () => {
      lastKey = ''
    },
  }
}
