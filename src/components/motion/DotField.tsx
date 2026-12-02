import { useEffect, useRef } from 'react'
import { FINE_POINTER, prefersReducedMotion } from '../../lib/gsap'
import { introReady } from '../../lib/intro'

const GAP = 24 // css px between dots
const R_BASE = 1
const R_MAX = 3.4
const REACH = 200 // cursor influence radius, css px
const PACKET_EVERY = 2600 // ms between packets crossing the field
const PACKET_SPEED = 0.42 // css px per ms
const RIPPLE_SPEED = 1.1 // css px per ms
const RIPPLE_BAND = 52 // thickness of the wave front, css px

/**
 * The hero's background: the same dots as the reach map, alive. Dots near the cursor grow
 * and take the accent; every few seconds a packet crosses one row and leaves a fading trail.
 * When the curtain lifts a wave of light runs out from the centre, and every click in the hero
 * sends one out from the pointer. Canvas, one cached base layer, idle while off screen.
 */
export function DotField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    const css = getComputedStyle(document.documentElement)
    const ink = css.getPropertyValue('--ink').trim() || '#0f0f0f'
    const accent = css.getPropertyValue('--accent').trim() || '#3443e0'
    const reduced = prefersReducedMotion()
    const pointerFine = window.matchMedia(FINE_POINTER).matches

    let w = 0
    let h = 0
    let cols = 0
    let rows = 0
    let ox = 0
    let oy = 0
    let glow = new Float32Array(0)
    const base = document.createElement('canvas')
    const pointer = { x: -9999, y: -9999, on: false }
    const packets: { row: number; x: number }[] = []
    const ripples: { x: number; y: number; t0: number }[] = []
    let lastSpawn = 0
    let raf = 0
    let visible = true
    let last = performance.now()

    const resize = () => {
      const rect = host.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = rect.width
      h = rect.height
      for (const c of [canvas, base]) {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      }
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      cols = Math.floor(w / GAP) + 1
      rows = Math.floor(h / GAP) + 1
      ox = (w - (cols - 1) * GAP) / 2
      oy = (h - (rows - 1) * GAP) / 2
      glow = new Float32Array(cols * rows)

      // the resting grid is drawn once and blitted every frame
      const b = base.getContext('2d')
      if (!b) return
      b.setTransform(dpr, 0, 0, dpr, 0, 0)
      b.clearRect(0, 0, w, h)
      b.fillStyle = ink
      b.globalAlpha = 0.11
      b.beginPath()
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ox + c * GAP
          const y = oy + r * GAP
          b.moveTo(x + R_BASE, y)
          b.arc(x, y, R_BASE, 0, Math.PI * 2)
        }
      }
      b.fill()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(base, 0, 0, w, h)
      ctx.fillStyle = accent
      for (let i = 0; i < glow.length; i++) {
        const g = glow[i]
        if (g < 0.02) continue
        const x = ox + (i % cols) * GAP
        const y = oy + Math.floor(i / cols) * GAP
        ctx.globalAlpha = 0.2 + 0.8 * g
        ctx.beginPath()
        ctx.arc(x, y, R_BASE + (R_MAX - R_BASE) * g, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const tick = (now: number) => {
      const dt = Math.min(48, now - last)
      last = now

      if (now - lastSpawn > PACKET_EVERY) {
        lastSpawn = now
        packets.push({ row: 1 + Math.floor(Math.random() * Math.max(1, rows - 2)), x: -GAP })
      }
      for (let p = packets.length - 1; p >= 0; p--) {
        packets[p].x += PACKET_SPEED * dt
        if (packets[p].x > w + GAP) packets.splice(p, 1)
      }

      const reachMax = Math.hypot(w, h)
      for (let q = ripples.length - 1; q >= 0; q--) {
        if ((now - ripples[q].t0) * RIPPLE_SPEED > reachMax) ripples.splice(q, 1)
      }

      for (let i = 0; i < glow.length; i++) {
        const c = i % cols
        const r = Math.floor(i / cols)
        const x = ox + c * GAP
        const y = oy + r * GAP
        let target = 0
        if (pointer.on) {
          const d = Math.hypot(x - pointer.x, y - pointer.y)
          if (d < REACH) target = (1 - d / REACH) ** 2
        }
        for (const p of packets) {
          if (p.row === r && Math.abs(x - p.x) < GAP * 0.6) target = 1
        }
        for (const ring of ripples) {
          const front = (now - ring.t0) * RIPPLE_SPEED
          const off = Math.abs(Math.hypot(x - ring.x, y - ring.y) - front)
          if (off < RIPPLE_BAND) target = Math.max(target, (1 - off / RIPPLE_BAND) * (1 - front / reachMax))
        }
        // fast to light, slow to fade: that slow fade is the packet's trail
        const k = target > glow[i] ? 0.35 : 0.045
        glow[i] += (target - glow[i]) * k
      }
      draw()
      if (visible) raf = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.on = true
    }
    const onLeave = () => {
      pointer.on = false
    }
    const onDown = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, t0: performance.now() })
    }

    resize()
    if (reduced) return // a still, quiet grid is all reduced motion gets

    const ro = new ResizeObserver(() => resize())
    ro.observe(host)
    // nothing animates behind the loader: the main thread is busy building the page there
    let started = false
    const run = () => {
      cancelAnimationFrame(raf)
      if (!visible || !started) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden
      run()
    })
    io.observe(host)
    let alive = true
    // the boot wave: the field lights up from the centre as the loader's squares leave
    introReady.then(() => {
      if (!alive) return
      started = true
      ripples.push({ x: w / 2, y: h * 0.5, t0: performance.now() + 350 })
      run()
    })
    host.addEventListener('pointerdown', onDown)
    if (pointerFine) {
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
    }

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      host.removeEventListener('pointerdown', onDown)
      io.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="dot-field" aria-hidden="true" />
}
