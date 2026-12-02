import { useRef } from 'react'
import { useParams } from 'react-router'
import { useReveal } from '../motion/hooks'
import { usePageMounted } from '../motion/transition-context'
import { useLang } from '../hooks/useLang'
import { companies, getCompany } from '../content/profile'
import { Button } from '../components/ui/Button'
import { Counter } from '../components/ui/Counter'
import { DitherImage } from '../components/ui/DitherImage'
import { PixelIcon } from '../components/ui/PixelIcon'
import { Dialog, Window } from '../components/ui/Window'
import { NotFound } from './NotFound'
import styles from './Case.module.css'

export function Case() {
  const { slug } = useParams()
  const company = getCompany(slug)
  if (!company) return <NotFound />
  return <CaseView key={slug} company={company} />
}

/** A case is a stack of windows, opening one by one as you scroll. */
function CaseView({ company }) {
  const { t, path } = useLang()
  const root = useRef(null)
  const role = t.work.roles[company.slug]
  const data = t.cases[company.slug]
  const next = companies[(companies.indexOf(company) + 1) % companies.length]
  useReveal(root)
  usePageMounted()

  return (
    <div ref={root} className={`container ${styles.case}`} data-scene="trabalho">
      <title>{`${company.name} — ${t.meta.title}`}</title>
      <meta name="description" content={role.summary} />

      <div className={styles.back}>
        <Button to={path('/#trabalho')}>← {t.case.back}</Button>
      </div>

      <Window
        title={`${company.name} — ${t.case.label}`}
        status={
          <>
            <span>{role.title}</span>
            <span className="tnum">{role.period}</span>
          </>
        }
        bodyClassName={styles.header}
      >
        <DitherImage src={company.logo} size={48} scale={2} alt={company.name} />
        <div className={styles.headerText}>
          <h1 className={styles.title} data-type>
            {company.name}
          </h1>
          <p className={styles.summary} data-appear>
            {role.summary}
          </p>
          <ul className={styles.tags} data-appear>
            {company.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </Window>

      <Window title={t.case.context} bodyClassName={styles.block}>
        <p className={styles.context} data-lines>
          {data.context}
        </p>
      </Window>

      <Window title={t.case.did} bodyClassName={styles.block}>
        <ol className={styles.did}>
          {data.contributions.map((c, i) => (
            <li key={c.title} className={styles.item} data-appear>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <h2 className={styles.itemTitle}>{c.title}</h2>
              <p>{c.text}</p>
            </li>
          ))}
        </ol>
      </Window>

      {data.results.length > 0 && (
        <Window title={t.case.result} bodyClassName={styles.results}>
          {data.results.map((m) => (
            <div key={m.label} className={styles.result}>
              <Counter metric={m} locale={t.locale} className={styles.value} />
              <p className={styles.resultLabel} data-appear>
                {m.label}
              </p>
              <p className={styles.resultNote} data-appear>
                {m.note}
              </p>
            </div>
          ))}
        </Window>
      )}

      <Dialog icon={<PixelIcon name="alert" scale={3} />} className={styles.learned}>
        <p className="label" data-appear>
          {t.case.learned}
        </p>
        <p className={styles.learnedText} data-type>
          {data.learned}
        </p>
      </Dialog>

      <nav className={styles.next} aria-label={t.case.next}>
        <span className="label">{t.case.next}</span>
        <Button isDefault to={path(`/work/${next.slug}`)}>
          {next.name} →
        </Button>
      </nav>
    </div>
  )
}
