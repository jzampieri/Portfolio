import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react'
import { companies, profile } from '../content/site'
import { useLang } from '../lib/i18n'
import { gsap, useGSAP, FINE_POINTER, MOTION_OK } from '../lib/gsap'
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
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        // Tiles are uncovered from the bottom edge up, as if a mask were being lifted off each one.
        gsap.fromTo(
          '.tile',
          { clipPath: 'inset(100% 0% 0% 0% round 24px)', y: 60 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            y: 0,
            duration: 1.3,
            ease: 'expo.out',
            stagger: 0.08,
            clearProps: 'clipPath',
            scrollTrigger: { trigger: '.bento', start: 'top 82%', once: true },
          },
        )

        // The fall from 8% to 3.6%, drawn: the line descends while the figure counts down.
        const slope = gsap.timeline({ scrollTrigger: { trigger: '.tile--lead', start: 'top 80%', once: true } })
        slope
          .fromTo('.slope__start', { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0.3)
          .fromTo('.slope__line', { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.6, ease: 'expo.inOut' }, 0.4)
          .fromTo('.slope__end', { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 0.6, ease: 'back.out(2.4)' }, 1.7)
          .fromTo('.slope__tag', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.15 }, 0.5)
      })

      /* Tiles lean toward the cursor, and a soft light follows it across the surface. */
      mm.add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
        const tiles = gsap.utils.toArray<HTMLElement>('.tile')
        const off = tiles.map((tile) => {
          gsap.set(tile, { transformPerspective: 1100 })
          const rx = gsap.quickTo(tile, 'rotationX', { duration: 0.7, ease: 'power3.out' })
          const ry = gsap.quickTo(tile, 'rotationY', { duration: 0.7, ease: 'power3.out' })
          const move = (e: PointerEvent) => {
            const r = tile.getBoundingClientRect()
            const px = (e.clientX - r.left) / r.width
            const py = (e.clientY - r.top) / r.height
            ry((px - 0.5) * 7)
            rx(-(py - 0.5) * 7)
            tile.style.setProperty('--mx', `${px * 100}%`)
            tile.style.setProperty('--my', `${py * 100}%`)
          }
          const leave = () => {
            rx(0)
            ry(0)
          }
          tile.addEventListener('pointermove', move)
          tile.addEventListener('pointerleave', leave)
          return () => {
            tile.removeEventListener('pointermove', move)
            tile.removeEventListener('pointerleave', leave)
          }
        })
        return () => off.forEach((fn) => fn())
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
          <svg className="slope" viewBox="0 0 260 130" aria-hidden="true">
            <line className="slope__axis" x1="14" y1="118" x2="246" y2="118" />
            <path className="slope__line" d="M20 22 C 120 22, 140 72, 238 72" pathLength={100} />
            <circle className="slope__start" cx="20" cy="22" r="5" />
            <circle className="slope__end" cx="238" cy="72" r="7" />
            <text className="slope__tag" x="20" y="10">8%</text>
            <text className="slope__tag slope__tag--end" x="238" y="100" textAnchor="end">
              {lead.value.toLocaleString(t.locale)}%
            </text>
          </svg>
          <div className="tile__figure-block">
            <Counter
              className="tile__figure tile__figure--xl"
              from={8}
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
          data-cursor="GitHub"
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
