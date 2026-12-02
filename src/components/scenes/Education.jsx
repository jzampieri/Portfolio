import { useLang } from '../../hooks/useLang'
import { BlockBar } from '../ui/Button'
import { PixelIcon } from '../ui/PixelIcon'
import { Window } from '../ui/Window'
import styles from './Education.module.css'

const progressOf = ({ start, end }) => {
  const s = new Date(start).getTime()
  const e = new Date(end).getTime()
  return Math.min(1, Math.max(0, (Date.now() - s) / (e - s)))
}

/** The degree as a copy-progress dialog; certifications as a Finder list. */
export function Education() {
  const { t } = useLang()
  const { degree } = t.education
  const pct = Math.round(progressOf(degree) * 100)

  return (
    <section id="formacao" className={`container ${styles.education}`} data-scene="formacao">
      <Window title={t.windows.education} className={styles.degree} bodyClassName={styles.degreeBody}>
        <p className="label" data-appear>
          {degree.period}
        </p>
        <h2 className={styles.school} data-type>
          {degree.school}
        </h2>
        <p className={styles.course} data-appear>
          {degree.course}
        </p>
        <div className={styles.progress}>
          <p className={styles.progressHead}>
            <span>{degree.note}</span>
            <span className="tnum">{pct}%</span>
          </p>
          <BlockBar value={pct} max={100} cells={30} label={`${pct}% ${degree.progress}`} />
        </div>
      </Window>

      <Window
        title={t.windows.certs}
        status={
          <>
            <span>
              {t.education.certifications.length} {t.work.items}
            </span>
            <span />
          </>
        }
        className={styles.certs}
        bodyClassName={styles.certsBody}
      >
        <ul>
          {t.education.certifications.map((c) => (
            <li key={c.name} className={styles.cert} data-appear>
              <PixelIcon name="document" scale={1} />
              <span className={styles.certName}>{c.name}</span>
              <span className={styles.issuer}>{c.issuer}</span>
            </li>
          ))}
        </ul>
      </Window>
    </section>
  )
}
