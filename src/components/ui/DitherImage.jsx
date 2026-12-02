import { useEffect, useRef } from 'react'
import { gsap } from '../../motion/gsap'
import { reducedMotion } from '../../motion/tokens'

/** Atkinson dithering (the 1984 Mac algorithm): spreads 6/8 of the error, which keeps highlights clean. */
function atkinson(gray, w, h) {
  const out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const on = gray[i] < 128
      out[i] = on ? 1 : 0
      const err = (gray[i] - (on ? 0 : 255)) / 8
      const spread = [
        [1, 0],
        [2, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
        [0, 2],
      ]
      for (const [dx, dy] of spread) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && nx < w && ny < h) gray[ny * w + nx] += err
      }
    }
  }
  return out
}

const cssColor = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/**
 * Any image, rendered 1-bit. `data-scan` lets the enclosing window "scan" it in row by row.
 * `size` is the art resolution; it is shown at `size * scale` CSS px with nearest-neighbour scaling.
 */
export function DitherImage({ src, size = 48, scale = 2, alt = '' }) {
  const canvas = useRef(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    let bits = null
    let rows = size

    const paint = () => {
      if (!bits) return
      const image = ctx.createImageData(size, size)
      const ink = rgb(cssColor('--ink'))
      const paper = rgb(cssColor('--paper'))
      for (let i = 0; i < bits.length; i++) {
        const y = Math.floor(i / size)
        const c = y < rows ? (bits[i] ? ink : paper) : paper
        image.data.set([...c, 255], i * 4)
      }
      ctx.putImageData(image, 0, 0)
    }

    const img = new Image()
    img.onload = () => {
      const tmp = document.createElement('canvas')
      tmp.width = tmp.height = size
      const t = tmp.getContext('2d')
      t.fillStyle = '#fff'
      t.fillRect(0, 0, size, size)
      t.drawImage(img, 0, 0, size, size)
      const { data } = t.getImageData(0, 0, size, size)
      const gray = new Float32Array(size * size)
      for (let i = 0; i < gray.length; i++) {
        gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]
      }
      bits = atkinson(gray, size, size)
      paint()
    }
    img.src = src

    // The enclosing window calls this to scan the image in, top to bottom.
    el.scan = () => {
      if (!bits || reducedMotion()) return null
      const state = { r: 0 }
      return gsap.to(state, {
        r: size,
        duration: 0.7,
        ease: `steps(${size / 2})`,
        onStart: () => {
          rows = 0
          paint()
        },
        onUpdate: () => {
          rows = Math.round(state.r)
          paint()
        },
      })
    }

    // Re-ink when the page is switched to inverse video.
    const mo = new MutationObserver(paint)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-invert'] })
    return () => mo.disconnect()
  }, [src, size])

  return (
    <canvas
      ref={canvas}
      width={size}
      height={size}
      data-scan
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      style={{ width: size * scale, height: size * scale, imageRendering: 'pixelated', border: '1px solid var(--ink)' }}
    />
  )
}
