import { useRef } from 'react'
import { TransitionLink } from '../../motion/transition'
import { useLang } from '../../hooks/useLang'
import { companies, monthsAt } from '../../content/profile'
import { PixelIcon } from '../ui/PixelIcon'
import { Window } from '../ui/Window'
import styles from './Work.module.css'

function Row({ company, role, to, openLabel }) {
  const ref = useRef(null)
  return (
    <li data-appear>
      <TransitionLink to={to} zoomFrom={ref} className={styles.row} aria-label={`${openLabel}: ${company.name}`}>
        <span ref={ref} className={styles.name}>
          <PixelIcon name="folder" scale={1} className={styles.icon} />
          {company.name}
        </span>
        <span className={styles.role}>{role.title}</span>
        <span className={`${styles.period} tnum`}>{role.period}</span>
        <span className={styles.open} aria-hidden="true">
          →
        </span>
      </TransitionLink>
    </li>
  )
}

/** Finder list view: one folder per company; opening one zooms into its case. */
export function Work() {
  const { t, path } = useLang()
  const months = companies.reduce((sum, c) => sum + monthsAt(c), 0)

  return (
    <section id="trabalho" className={`container ${styles.work}`} data-scene="trabalho">
      <Window
        title={t.windows.work}
        status={
          <>
            <span>
              {companies.length} {t.work.items}
            </span>
            <span>
              {months} {t.about.months}
            </span>
          </>
        }
        bodyClassName={styles.body}
      >
        <div className={styles.intro}>
          <h2 className={styles.title} data-type>
            {t.work.title}
          </h2>
          <p data-appear>{t.work.intro}</p>
        </div>

        <div className={styles.table}>
          <div className={styles.header} aria-hidden="true">
            <span>{t.work.columns.name}</span>
            <span className={styles.role}>{t.work.columns.role}</span>
            <span className={styles.period}>{t.work.columns.period}</span>
            <span />
          </div>
          <ul>
            {companies.map((c) => (
              <Row
                key={c.slug}
                company={c}
                role={t.work.roles[c.slug]}
                to={path(`/work/${c.slug}`)}
                openLabel={t.work.view}
              />
            ))}
          </ul>
        </div>
      </Window>
    </section>
  )
}
