import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react'
import { companies, profile } from '../content/site'
import { useLang } from '../lib/i18n'
import { enter, gsap, useGSAP, MOTION_OK } from '../lib/gsap'
import { Counter } from './motion/Counter'
import { RevealText } from './motion/RevealText'

type Repos = { status: 'loading' } | { status: 'ok'; count: number } | { status: 'error' }
const CACHE_KEY = 'jz-gh-repos'

function useRepoCount(user: string): Repos {
  const [state, setState] = useState<Repos>(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY)
      if (cached) return { status: 'ok', count: Number(cached) }
    } catch {
      /* storage unavailable */
    }
    return { status: 'loading' }
  })

  useEffect(() => {
    if (state.status !== 'loading') return
    const ctrl = new AbortController()
    fetch(`https://api.github.com/users/${user}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { public_repos?: number }) => {
        if (typeof data.public_repos !== 'number') throw new Error('unexpected response')
        try {
          sessionStorage.setItem(CACHE_KEY, String(data.public_repos))
        } catch {
          /* ignore */
        }
        setState({ status: 'ok', count: data.public_repos })
      })
      .catch((err: unknown) => {
        if ((err as Error).name !== 'AbortError') setState({ status: 'error' })
      })
    return () => ctrl.abort()
  }, [user, state.status])

  return state
}

export function Results() {
  const { t } = useLang()
  const r = t.results
  const [lead, stability, onboarding] = r.items
  const repos = useRepoCount(profile.githubUser)
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        enter(
          '.tile',
          { autoAlpha: 0, y: 60, scale: 0.97 },
          {
            duration: 1.2,
            stagger: { each: 0.08, from: 'start' },
            scrollTrigger: { trigger: '.bento', start: 'top 82%', once: true },
          },
        )
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="resultados" className="section results" aria-labelledby="results-title">
      <RevealText as="h2" id="results-title" className="section-title">
        {r.title}
      </RevealText>

      <div className="bento">
        <article className="tile tile--ink tile--lead">
          <p className="tile__company">{lead.company}</p>
          <div className="tile__figure-block">
            <Counter
              className="tile__figure tile__figure--xl"
              value={lead.value}
              decimals={lead.decimals}
              suffix={lead.suffix}
              locale={t.locale}
            />
            <p className="tile__label">
              {lead.label} <s className="tile__was">{r.was}</s>
            </p>
          </div>
          <p className="tile__note">{lead.note}</p>
        </article>

        <article className="tile tile--soft tile--b">
          <p className="tile__company">{stability.company}</p>
          <Counter
            className="tile__figure"
            value={stability.value}
            decimals={stability.decimals}
            suffix={stability.suffix}
            locale={t.locale}
          />
          <p className="tile__label">{stability.label}</p>
          <p className="tile__note">{stability.note}</p>
        </article>

        <article className="tile tile--accent tile--c">
          <p className="tile__company">{onboarding.company}</p>
          <Counter
            className="tile__figure"
            prefix={onboarding.prefix}
            value={onboarding.value}
            decimals={onboarding.decimals}
            suffix={onboarding.suffix}
            locale={t.locale}
          />
          <p className="tile__label">{onboarding.label}</p>
          <p className="tile__note">{onboarding.note}</p>
        </article>

        <article className="tile tile--line tile--d">
          <div className="tile__row">
            <Counter className="tile__figure tile__figure--sm" value={companies.length} locale={t.locale} />
            <p className="tile__label">{r.companies.label}</p>
          </div>
          <ul className="tile__logos">
            {companies.map((c) => (
              <li key={c.slug}>
                <img src={c.logo} alt={c.name} width={48} height={48} loading="lazy" />
              </li>
            ))}
          </ul>
        </article>

        <article className="tile tile--soft tile--e">
          <p className="tile__company">
            <span className="status-dot" aria-hidden="true" />
            {r.current.label}
          </p>
          <p className="tile__name">{r.current.value}</p>
          <p className="tile__note">{r.current.note}</p>
        </article>

        <a
          className="tile tile--ink tile--f"
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          aria-busy={repos.status === 'loading'}
        >
          <span className="tile__top">
            <GithubLogo weight="fill" className="tile__icon" aria-hidden="true" />
            <ArrowUpRight weight="bold" className="tile__arrow" aria-hidden="true" />
          </span>
          {repos.status === 'ok' && (
            <span className="tile__stack">
              <Counter className="tile__figure tile__figure--sm" value={repos.count} locale={t.locale} />
              <span className="tile__label">{r.github.label}</span>
            </span>
          )}
          {repos.status === 'loading' && (
            <span className="tile__stack">
              <span className="tile__figure tile__figure--sm skeleton" aria-hidden="true" />
              <span className="tile__label">{r.github.loading}</span>
            </span>
          )}
          {repos.status === 'error' && (
            <span className="tile__stack">
              <span className="tile__label">{r.github.error}</span>
            </span>
          )}
        </a>
      </div>
    </section>
  )
}
