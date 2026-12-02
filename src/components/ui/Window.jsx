import styles from './ui.module.css'

/**
 * The 1-bit window: striped title bar, close box, hard 2px shadow.
 * `open` = "manual" when a component drives its own opening; omit for scroll-triggered opening.
 */
export function Window({ title, status, open, className = '', bodyClassName = '', as: Tag = 'section', children, ...rest }) {
  return (
    <Tag className={`${styles.window} ${className}`} data-window={open || ''} {...rest}>
      <div className={styles.titlebar} aria-hidden={!title}>
        <span className={styles.closeBox} aria-hidden="true" />
        {title && <span className={styles.title}>{title}</span>}
      </div>
      {status && <div className={styles.status}>{status}</div>}
      <div className={`${styles.body} ${bodyClassName}`}>{children}</div>
    </Tag>
  )
}

/** Alert-style dialog: icon on the left, message on the right. Double border, no title bar. */
export function Dialog({ icon, className = '', children, ...rest }) {
  return (
    <div className={`${styles.dialog} ${className}`} data-window="" {...rest}>
      <div className={styles.dialogInner}>
        {icon && <div className={styles.dialogIcon}>{icon}</div>}
        <div className={styles.dialogBody}>{children}</div>
      </div>
    </div>
  )
}
