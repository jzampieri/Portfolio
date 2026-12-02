// 1-bit motion primitives: zoom rects, Bayer dither dissolve, typing and list population.
import { gsap, SplitText } from './gsap'
import { dur } from './tokens'

/* ---------------- Zoom rects ---------------- */

let layer = null
const zoomLayer = () => {
  if (!layer || !layer.isConnected) {
    layer = document.createElement('div')
    layer.className = 'zoom-layer'
    layer.setAttribute('aria-hidden', 'true')
    document.body.appendChild(layer)
  }
  return layer
}

const lerp = (a, b, t) => a + (b - a) * t

/**
 * The classic "window opening" outline: a short trail of rectangles growing from `from` to `to`
 * (viewport rects). Returns a timeline; nothing is left in the DOM when it ends.
 */
export function zoomRects(from, to, { frames = 7, trail = 3 } = {}) {
  const host = zoomLayer()
  const rects = []
  const clear = () => rects.forEach((r) => r.remove())
  const tl = gsap.timeline({ onComplete: clear, onInterrupt: clear })
  for (let i = 0; i < frames; i++) {
    const t = 1 - (1 - (i + 1) / frames) ** 2
    const el = document.createElement('div')
    el.className = 'zoom-rect'
    Object.assign(el.style, {
      left: `${Math.round(lerp(from.left, to.left, t))}px`,
      top: `${Math.round(lerp(from.top, to.top, t))}px`,
      width: `${Math.round(lerp(from.width, to.width, t))}px`,
      height: `${Math.round(lerp(from.height, to.height, t))}px`,
      display: 'none',
    })
    host.appendChild(el)
    rects.push(el)
    tl.set(el, { display: 'block' }, i * dur.frame)
    tl.set(el, { display: 'none' }, (i + trail) * dur.frame)
  }
  return tl
}

/** A small rect at the centre of `rect` — the default origin for a window opening "from nowhere". */
export const seedRect = (rect, size = 24) => ({
  left: rect.left + rect.width / 2 - size / 2,
  top: rect.top + rect.height / 2 - size / 2,
  width: size,
  height: size,
})

/* ---------------- Dither dissolve ---------------- */

// 8×8 ordered-dither (Bayer) matrix: cells switch on in this order, which reads as a pixel dissolve.
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30,
  54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
]
const CELL = 8 // css px per dither cell

/** Full-screen canvas that dissolves in/out with ordered dithering, in the paper colour. */
export function createDitherCover(canvas) {
  const ctx = canvas.getContext('2d')
  let cols = 0
  let rows = 0
  let image = null
  const state = { p: 0 }

  const resize = () => {
    cols = Math.ceil(window.innerWidth / CELL)
    rows = Math.ceil(window.innerHeight / CELL)
    canvas.width = cols
    canvas.height = rows
    image = ctx.createImageData(cols, rows)
  }

  const paint = () => {
    const paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#ffffff'
    const v = parseInt(paper.slice(1, 3), 16)
    const limit = state.p * 64
    const data = image.data
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4
        data[i] = data[i + 1] = data[i + 2] = v
        data[i + 3] = BAYER[(y & 7) * 8 + (x & 7)] < limit ? 255 : 0
      }
    }
    ctx.putImageData(image, 0, 0)
  }

  const run = (to, duration) => {
    resize()
    canvas.style.display = 'block'
    return gsap.to(state, {
      p: to,
      duration,
      ease: 'steps(16)',
      onUpdate: paint,
      onStart: paint,
      onComplete: () => {
        if (to === 0) canvas.style.display = 'none'
      },
    })
  }

  return {
    cover: (duration = dur.dissolve) => run(1, duration),
    uncover: (duration = dur.dissolve) => run(0, duration),
    /** Jump to full coverage without animating (used to hand off from the boot screen). */
    fill: () => {
      resize()
      state.p = 1
      canvas.style.display = 'block'
      paint()
    },
  }
}

/* ---------------- Typing and population ---------------- */

// Explicit hidden → visible so it works while the parent window is still hidden.
const reveal = (targets, each) =>
  gsap.fromTo(targets, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.001, stagger: each })

/** Types `el` character by character (visibility only, no fades). Returns a timeline. */
export function typeOn(el, { total = 0.9 } = {}) {
  const split = SplitText.create(el, { type: 'words,chars' })
  const per = Math.min(dur.type, total / Math.max(1, split.chars.length))
  return gsap.timeline({ onComplete: () => split.revert() }).add(reveal(split.chars, per))
}

/** Lines of a paragraph appear one after another, like a slow redraw. */
export function linesOn(el) {
  const split = SplitText.create(el, { type: 'lines' })
  return gsap.timeline({ onComplete: () => split.revert() }).add(reveal(split.lines, dur.appear))
}

/** Items appear one by one in DOM order. */
export const appear = (els, each = dur.appear) =>
  gsap.to(els, { visibility: 'visible', duration: 0.001, stagger: each })
