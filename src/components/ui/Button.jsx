import { TransitionLink } from '../../motion/transition'
import styles from './ui.module.css'

/**
 * Rounded-rect 1-bit button. Hover/press invert instantly (no easing — the screen just redraws).
 * `isDefault` draws the thick outer ring of a dialog's default button.
 * Pass `to` for an internal route, `href` for anything else, neither for a <button>.
 */
export function Button({ to, href, external, download, isDefault = false, className = '', children, ...rest }) {
  const cls = `${styles.button} ${isDefault ? styles.default : ''} ${className}`
  if (to) {
    return (
      <TransitionLink to={to} className={cls} {...rest}>
        {children}
      </TransitionLink>
    )
  }
  if (href) {
    return (
      <a
        href={href}
        className={cls}
        {...(external && { target: '_blank', rel: 'noreferrer' })}
        {...(download && { download: '' })}
        {...rest}
      >
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}

/** Horizontal bar built from discrete cells; `dither` fills with the 50% pattern instead of solid ink. */
export function BlockBar({ value, max, cells = 24, dither = false, label }) {
  const filled = Math.round((value / max) * cells)
  return (
    <span className={styles.bar} role="img" aria-label={label}>
      {Array.from({ length: cells }, (_, i) => (
        <span key={i} className={styles.cell}>
          {i < filled && <span className={dither ? styles.fillDither : styles.fill} data-cell />}
        </span>
      ))}
    </span>
  )
}

/** Checkbox glyph (decorative). The X is revealed by the window's tick sequence. */
export function Check({ children }) {
  return (
    <span className={styles.check}>
      <span className={styles.box} aria-hidden="true">
        <span className={styles.tick} data-tick />
      </span>
      {children}
    </span>
  )
}
