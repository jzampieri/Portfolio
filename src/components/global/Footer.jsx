import { scrollToTarget } from '../../motion/lenis'
import { useLang } from '../../hooks/useLang'
import { profile } from '../../content/profile'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useLang()
  return (
    <footer className={styles.footer}>
      <div className={styles.rule} aria-hidden="true" />
      <div className={`container ${styles.row}`}>
        <span>
          © {YEAR} {profile.fullName}
        </span>
        <span className={styles.built}>{t.footer.built}</span>
        <button type="button" className={styles.top} onClick={() => scrollToTarget(0)}>
          {t.footer.backToTop} ↑
        </button>
      </div>
    </footer>
  )
}
