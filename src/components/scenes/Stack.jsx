import { useLang } from '../../hooks/useLang'
import { Check } from '../ui/Button'
import { Window } from '../ui/Window'
import styles from './Stack.module.css'

/** Control panel: one group box per area; the boxes tick themselves one by one when the window opens. */
export function Stack() {
  const { t } = useLang()
  return (
    <section id="stack" className={`container ${styles.stack}`} data-scene="stack">
      <Window title={t.windows.stack} bodyClassName={styles.body}>
        <h2 className={styles.title} data-type>
          {t.stack.title}
        </h2>
        <div className={styles.grid}>
          {t.stack.groups.map((g) => (
            <fieldset key={g.title} className={styles.group} data-appear>
              <legend className={styles.legend}>{g.title}</legend>
              <p className={styles.note}>{g.note}</p>
              <ul className={styles.items}>
                {g.items.map((item) => (
                  <li key={item}>
                    <Check>{item}</Check>
                  </li>
                ))}
              </ul>
            </fieldset>
          ))}
        </div>
      </Window>
    </section>
  )
}
