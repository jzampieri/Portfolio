import { useRef } from 'react'
import { SealCheck } from '@phosphor-icons/react'
import { useLang } from '../lib/i18n'
import { enter, gsap, useGSAP, MOTION_OK } from '../lib/gsap'
import { RevealText } from './motion/RevealText'
import { Roll } from './motion/Roll'

function groupByIssuer(certs: { name: string; issuer: string }[]) {
  const groups = new Map<string, string[]>()
  certs.forEach((c) => groups.set(c.issuer, [...(groups.get(c.issuer) ?? []), c.name]))
  return [...groups.entries()]
}

export function Education() {
  const { t } = useLang()
  const e = t.education
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        /* The degree card tells its own story: the years connect, then the seal lands. */
        const degree = gsap.timeline({ scrollTrigger: { trigger: '.degree', start: 'top 75%', once: true } })
        degree
          .fromTo('.edu__school-letter', { yPercent: 100 }, { yPercent: 0, duration: 1.3, stagger: 0.06 })
          .fromTo(
            '.degree__line i',
            { scaleX: 0 },
            { scaleX: 1, duration: 1.4, ease: 'expo.inOut', transformOrigin: 'left center' },
            0.3,
          )
          .fromTo('.degree__to', { autoAlpha: 0.25 }, { autoAlpha: 1, duration: 0.4 }, 1.4)
          .fromTo(
            '.degree__badge',
            { scale: 0.4, autoAlpha: 0, rotation: -12 },
            { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.7, ease: 'back.out(2)' },
            1.5,
          )

        enter(
          '.lang-card',
          { autoAlpha: 0, y: 50 },
          { duration: 1.1, stagger: 0.1, scrollTrigger: { trigger: '.edu__grid', start: 'top 75%', once: true } },
        )
        enter(
          '.cert-pill',
          { autoAlpha: 0, y: 18 },
          { duration: 0.8, stagger: 0.03, scrollTrigger: { trigger: '.certs-card', start: 'top 85%', once: true } },
        )
      })
    },
    { scope: rootRef },
  )

  const groups = groupByIssuer(e.certifications)

  return (
    <section ref={rootRef} id="formacao" className="section edu" aria-labelledby="edu-title">
      <RevealText as="h2" id="edu-title" className="section-title">
        {e.title}
      </RevealText>

      <div className="edu__grid">
        <article className="degree">
          <div className="degree__top">
            <h3 className="degree__course">{e.degree.course}</h3>
            <span className="degree__badge">
              <SealCheck weight="fill" aria-hidden="true" />
              {e.degree.status}
            </span>
          </div>
          <p className="edu__school" aria-label={e.degree.school}>
            {[...e.degree.school].map((c, i) => (
              <span key={i} className="edu__school-mask" aria-hidden="true">
                <span className="edu__school-letter">{c}</span>
              </span>
            ))}
          </p>
          <div className="degree__timeline">
            <span>{e.degree.from}</span>
            <span className="degree__line" aria-hidden="true">
              <i />
            </span>
            <span className="degree__to">{e.degree.to}</span>
          </div>
        </article>

        {e.languages.map((l, i) => (
          <article key={l.name} className={`lang-card lang-card--${i === 0 ? 'soft' : 'accent'} has-roll`}>
            <h3 className="lang-card__name">
              <Roll text={l.name} />
            </h3>
            <div className="lang-card__foot">
              {l.note ? <p className="lang-card__note">{l.note}</p> : <span />}
              <p className="lang-card__level">{l.level}</p>
            </div>
          </article>
        ))}

        <div className="certs-card">
          <div className="certs-card__head">
            <h3>{e.certsTitle}</h3>
            <span className="certs-card__count">{String(e.certifications.length).padStart(2, '0')}</span>
          </div>
          <div className="certs-card__groups">
            {groups.map(([issuer, names]) => (
              <div key={issuer} className="certs-card__group">
                <p className="certs-card__issuer">{issuer}</p>
                <ul className="pills">
                  {names.map((n) => (
                    <li key={n} className="pill cert-pill">
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
