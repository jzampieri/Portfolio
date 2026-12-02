import { useLang } from '../../hooks/useLang'
import { BlockBar } from '../ui/Button'
import { Counter } from '../ui/Counter'
import { Window } from '../ui/Window'
import styles from './Results.module.css'

/** Three measured results. Numbers count in steps; before/after bars fill cell by cell. */
export function Results() {
  const { t } = useLang()
  const items = t.numbers.items
  return (
    <section id="resultados" className={`container ${styles.results}`} data-scene="resultados">
      <Window
        title={t.windows.results}
        status={
          <>
            <span>
              {items.length} {t.numbers.unit}
            </span>
            <span>{t.numbers.source}</span>
          </>
        }
        bodyClassName={styles.body}
      >
        <h2 className={styles.title} data-type>
          {t.numbers.title}
        </h2>
        <ol className={styles.list}>
          {items.map((m) => (
            <li key={m.label} className={styles.metric}>
              <p className="label" data-appear>
                {m.label}
              </p>
              <Counter metric={m} locale={t.locale} className={styles.value} />
              <div className={styles.bars}>
                {m.bars.map((b, i) => (
                  <div key={b.label} className={styles.bar}>
                    <span className="label">{b.label}</span>
                    <BlockBar value={b.value} max={m.max} cells={20} dither={i < m.bars.length - 1} label={`${b.label}: ${b.value}`} />
                  </div>
                ))}
              </div>
              <p className={styles.note} data-appear>
                {m.note}
              </p>
            </li>
          ))}
        </ol>
      </Window>
    </section>
  )
}
