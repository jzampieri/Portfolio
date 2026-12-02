import { useLang } from '../../hooks/useLang'
import { companies, monthsAt } from '../../content/profile'
import { PixelIcon } from '../ui/PixelIcon'
import { Dialog, Window } from '../ui/Window'
import styles from './About.module.css'

const FILL = { ink: styles.pInk, d50: styles.pD50, d25: styles.pD25, d6: styles.pD6 }

/** "About this engineer": career drawn like a memory bar — one cell per month, one pattern per company. */
export function About() {
  const { t } = useLang()
  const timeline = [...companies].reverse().map((c) => ({ ...c, months: monthsAt(c) }))
  const total = timeline.reduce((sum, c) => sum + c.months, 0)

  return (
    <section id="sobre" className={`container ${styles.about}`} data-scene="sobre">
      <Window title={t.windows.about} className={styles.window} bodyClassName={styles.body}>
        <div className={styles.head}>
          <PixelIcon name="terminal" scale={3} />
          <div>
            <h2 className={styles.title} data-type>
              {t.about.title}
            </h2>
            <p className={styles.sub} data-appear>
              {t.about.sub}
            </p>
          </div>
        </div>

        <p className={styles.lead} data-lines>
          {t.about.lead}
        </p>
        <p className={styles.text} data-lines>
          {t.about.body}
        </p>

        <div className={styles.career}>
          <p className={styles.careerHead} data-appear>
            <span className="label">{t.about.trajectory}</span>
            <span className="label">
              {total} {t.about.months}
            </span>
          </p>
          <div className={styles.memory} role="img" aria-label={`${t.about.trajectory}: ${total} ${t.about.months}`}>
            {timeline.flatMap((c) =>
              Array.from({ length: c.months }, (_, i) => (
                <span key={`${c.slug}-${i}`} className={styles.month}>
                  <span className={FILL[c.pattern]} data-cell />
                </span>
              )),
            )}
          </div>
          <ul className={styles.legend}>
            {timeline.map((c) => (
              <li key={c.slug} data-appear>
                <span className={`${styles.swatch} ${FILL[c.pattern]}`} aria-hidden="true" />
                <span>{c.name}</span>
                <span className={styles.dots} aria-hidden="true" />
                <span className="tnum">
                  {c.months} {t.about.months}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <dl className={styles.facts}>
          {t.about.facts.map((f) => (
            <div key={f.key} className={styles.fact} data-appear>
              <dt>{f.key}</dt>
              <span className={styles.dots} aria-hidden="true" />
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </Window>

      <Dialog icon={<PixelIcon name="alert" scale={3} />} className={styles.quote}>
        <p className={styles.quoteText} data-type>
          {t.about.quote}
        </p>
        <p className={styles.quoteNote} data-appear>
          {t.about.quoteNote}
        </p>
      </Dialog>
    </section>
  )
}
