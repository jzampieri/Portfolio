import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUp, ArrowUpRight, Check, DownloadSimple } from '@phosphor-icons/react'
import { profile } from '../content/site'
import { useLang } from '../lib/i18n'
import { useCopy } from '../lib/use-copy'
import { enter, gsap, useGSAP, FINE_POINTER, MOTION_OK } from '../lib/gsap'
import { scrollToId } from '../lib/smooth-scroll'
import { RevealText } from './motion/RevealText'
import { Magnetic } from './motion/Magnetic'
import { Roll } from './motion/Roll'
import { WeightName } from './motion/WeightName'

const YEAR = new Date().getFullYear()

/** São Paulo wall-clock time, so a recruiter abroad can see the overlap at a glance. */
function LocalTime({ locale }: { locale: string }) {
  const [time, setTime] = useState(() => formatSaoPaulo(locale))
  // Keyed by locale at the call site, so a language switch remounts with the right format.
  useEffect(() => {
    const id = window.setInterval(() => setTime(formatSaoPaulo(locale)), 15_000)
    return () => window.clearInterval(id)
  }, [locale])
  return <time>{time}</time>
}

function formatSaoPaulo(locale: string) {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date())
}

export function Contact() {
  const { t, lang, toggle } = useLang()
  const c = t.contact
  const f = t.footer
  const { copied, copy } = useCopy(2400)
  const rootRef = useRef<HTMLElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        // The closing panel grows into place: wide rounded shoulders flatten as it arrives.
        gsap.fromTo(
          '.contact__panel',
          { scale: 0.93, borderTopLeftRadius: 160, borderTopRightRadius: 160 },
          {
            scale: 1,
            borderTopLeftRadius: 40,
            borderTopRightRadius: 40,
            ease: 'none',
            scrollTrigger: { trigger: rootRef.current, start: 'top bottom', end: 'top 20%', scrub: true },
          },
        )

        const tl = gsap.timeline({ scrollTrigger: { trigger: '.contact__rule', start: 'top 90%', once: true } })
        tl.fromTo(
          '.contact__rule-line',
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: 'left center', duration: 1.4, ease: 'expo.inOut' },
        )
          .fromTo(
            '.contact__cta',
            { scale: 0, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 1, ease: 'back.out(1.5)' },
            '-=0.7',
          )
          .fromTo(
            '.contact__pills > li',
            { y: 24, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.07 },
            '-=0.6',
          )

        // The name rises into the bottom of the page, letter by letter.
        enter(
          '.footer__name .wn__ch',
          { yPercent: 100 },
          {
            duration: 1.4,
            stagger: 0.04,
            ease: 'expo.out',
            scrollTrigger: { trigger: '.footer__name', start: 'top 98%', once: true },
          },
        )
      })

      /* Over the address, a small pill follows the cursor and says what a click does. */
      mm.add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
        const pill = pillRef.current
        const mail = rootRef.current?.querySelector<HTMLElement>('.contact__mail')
        if (!pill || !mail) return
        const xTo = gsap.quickTo(pill, 'x', { duration: 0.5, ease: 'power3.out' })
        const yTo = gsap.quickTo(pill, 'y', { duration: 0.5, ease: 'power3.out' })
        gsap.set(pill, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 })
        const move = (e: PointerEvent) => {
          xTo(e.clientX)
          yTo(e.clientY)
        }
        const enter = (e: PointerEvent) => {
          gsap.set(pill, { x: e.clientX, y: e.clientY })
          gsap.to(pill, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.8)', overwrite: 'auto' })
        }
        const leave = () => gsap.to(pill, { scale: 0, autoAlpha: 0, duration: 0.3, ease: 'power3.in', overwrite: 'auto' })
        mail.addEventListener('pointermove', move)
        mail.addEventListener('pointerenter', enter)
        mail.addEventListener('pointerleave', leave)
        return () => {
          mail.removeEventListener('pointermove', move)
          mail.removeEventListener('pointerenter', enter)
          mail.removeEventListener('pointerleave', leave)
        }
      })
    },
    { scope: rootRef },
  )

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToId(id)
  }

  return (
    <section ref={rootRef} id="contato" className="contact" aria-labelledby="contact-title">
      <div className="contact__panel">
        <div className="contact__inner">
          <RevealText as="h2" id="contact-title" className="contact__title">
            {c.titleStart} <em className="contact__accent">{c.titleEnd}</em>
          </RevealText>
          <p className="contact__body">{c.body}</p>

          <button
            type="button"
            className={`contact__mail has-roll ${copied ? 'is-copied' : ''}`}
            onClick={() => copy(profile.email)}
            aria-label={`${c.copy}: ${profile.email}`}
          >
            <Roll text={profile.email} />
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? c.copied : ''}
          </span>
          <p className={`contact__copied ${copied ? 'is-on' : ''}`} aria-hidden="true">
            <Check weight="bold" />
            {c.copied}
          </p>

          <div className="contact__rule">
            <span className="contact__rule-line" aria-hidden="true" />
            <Magnetic className="contact__cta" strength={0.45}>
              <a className="btn-round btn-round--accent" href={`mailto:${profile.email}`}>
                <span data-magnetic-label className="btn-round__label">
                  {c.cta}
                </span>
              </a>
            </Magnetic>
          </div>

          <ul className="contact__pills">
            <li>
              <a className="pill-link has-roll" href={profile.phoneHref}>
                <Roll text={profile.phone} />
              </a>
            </li>
            <li>
              <a className="pill-link has-roll" href={profile.linkedin} target="_blank" rel="noreferrer">
                <Roll text="LinkedIn" />
                <ArrowUpRight weight="bold" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a className="pill-link has-roll" href={profile.github} target="_blank" rel="noreferrer">
                <Roll text="GitHub" />
                <ArrowUpRight weight="bold" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a className="pill-link has-roll" href={profile.resume} download>
                <Roll text={t.nav.resume} />
                <DownloadSimple weight="bold" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>

        <footer className="footer" data-weight-field>
          <div className="footer__cols">
            <div>
              <p className="footer__label">{f.nav}</p>
              <ul className="footer__list">
                {t.nav.links.map(({ id, label }) => (
                  <li key={id}>
                    <a href={`#${id}`} onClick={go(id)} className="has-roll">
                      <Roll text={label} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="footer__label">{f.socials}</p>
              <ul className="footer__list">
                <li>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" className="has-roll">
                    <Roll text="LinkedIn" />
                  </a>
                </li>
                <li>
                  <a href={profile.github} target="_blank" rel="noreferrer" className="has-roll">
                    <Roll text="GitHub" />
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="footer__label">{f.files}</p>
              <ul className="footer__list">
                <li>
                  <a href={profile.resume} download className="has-roll">
                    <Roll text={`${t.nav.resume} (PDF)`} />
                  </a>
                </li>
              </ul>
            </div>
            <div className="footer__top-wrap">
              <Magnetic strength={0.4}>
                <a href="#top" onClick={go('top')} className="btn-round btn-round--line footer__top">
                  <span data-magnetic-label className="btn-round__label">
                    <ArrowUp weight="bold" aria-hidden="true" />
                    {f.top}
                  </span>
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="footer__bar">
            <span>
              © {YEAR} {f.rights}
            </span>
            <span className="footer__local">
              {f.local} <LocalTime key={t.locale} locale={t.locale} /> <span className="footer__tz">GMT−3</span>
            </span>
            <div className="lang-switch lang-switch--sm" role="group" aria-label={t.nav.language}>
              <button type="button" aria-pressed={lang === 'pt'} onClick={() => lang !== 'pt' && toggle()}>
                PT
              </button>
              <button type="button" aria-pressed={lang === 'en'} onClick={() => lang !== 'en' && toggle()}>
                EN
              </button>
            </div>
          </div>

          {/* The page closes on the name it opened with, same weight under the cursor. */}
          <WeightName className="footer__name" text={profile.name} />
        </footer>
      </div>

      <span ref={pillRef} className="copy-pill" aria-hidden="true">
        {copied ? c.copied : c.copy}
      </span>
    </section>
  )
}
