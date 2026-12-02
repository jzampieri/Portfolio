import type { CSSProperties } from 'react'

/**
 * Letters roll up one after another on hover of the closest `.has-roll` parent,
 * revealing an identical copy underneath. Screen readers get the plain text once.
 */
export function Roll({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`roll ${className ?? ''}`}>
      <span className="sr-only">{text}</span>
      <span className="roll__row" aria-hidden="true">
        {[...text].map((c, i) => {
          const ch = c === ' ' ? ' ' : c
          return (
            <span key={i} className="roll__ch" data-ch={ch} style={{ '--i': i } as CSSProperties}>
              {ch}
            </span>
          )
        })}
      </span>
    </span>
  )
}
