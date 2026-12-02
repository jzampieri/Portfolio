import { ICONS, gridSize, pixelPath } from './pixels'

/** Crisp 1-bit icon. `scale` is CSS px per art pixel (keep it an integer). */
export function PixelIcon({ name, scale = 2, className, title }) {
  const rows = ICONS[name]
  const { w, h } = gridSize(rows)
  return (
    <svg
      className={className}
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path fill="var(--paper)" d={pixelPath(rows, 'o')} />
      <path fill="var(--ink)" d={pixelPath(rows, '#')} />
    </svg>
  )
}
