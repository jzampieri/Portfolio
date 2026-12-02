import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUpRight, DownloadSimple } from '@phosphor-icons/react'
import { profile } from '../content/site'
import { useLang } from '../lib/i18n'
import { gsap, ScrollTrigger, useGSAP, ease, prefersReducedMotion } from '../lib/gsap'
import { scrollToId, setScrollLocked } from '../lib/smooth-scroll'
import { Magnetic } from './motion/Magnetic'
import { Roll } from './motion/Roll'

const YEAR = new Date().getFullYear()

export function Nav() {
  const { t, lang, toggle } = useLang()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const fabRef = useRef<HTMLDivElement>(null)
  const fabButtonRef = useRef<HTMLButtonElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const scrolledRef = useRef(false)
  const wasOpenRef = useRef(false)
  const openerRef = useRef<HTMLElement | null>(null)

  const showFab = (show: boolean) => {
    const fab = fabRef.current
    if (!fab) return
    gsap.to(fab, {
      scale: show ? 1 : 0,
      autoAlpha: show ? 1 : 0,
      duration: show ? 0.6 : 0.35,
      ease: show ? 'back.out(1.7)' : 'power3.in',
      overwrite: true,
    })
  }

  // Once the top bar has scrolled away, the menu lives in a round button.
  useGSAP(() => {
    gsap.set(fabRef.current, { scale: 0, autoAlpha: 0 })
    gsap.set(overlayRef.current, { autoAlpha: 0 })
    gsap.fromTo(
      '.fab__progress',
      { strokeDashoffset: 100 },
      { strokeDashoffset: 0, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3, refreshPriority: -1 } },
    )
    ScrollTrigger.create({
      refreshPriority: -1,
      start: () => window.innerHeight * 0.5,
      end: 'max',
      onToggle: (self) => {
        scrolledRef.current = self.isActive
        if (!wasOpenRef.current) showFab(self.isActive)
      },
    })

    // Over the dark closing panel the button flips to light, so it never disappears.
    const contact = document.getElementById('contato')
    if (contact && fabButtonRef.current) {
      ScrollTrigger.create({
        refreshPriority: -1,
        trigger: contact,
        start: 'top 80px',
        end: 'bottom top',
        toggleClass: { targets: fabButtonRef.current, className: 'is-on-dark' },
      })
    }

    // Sections live outside this component, so pass elements rather than selector text.
    t.nav.links.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (!section) return
      ScrollTrigger.create({
        refreshPriority: -1,
        trigger: section,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => setActive((prev) => (self.isActive ? id : prev === id ? null : prev)),
      })
    })
  })

  /*
    The menu opens as a circle growing out of whichever button was pressed,
    the links rise out of their masks, then the side details fade in.
    Closing reverses the circle back into the button.
  */
  useGSAP(
    () => {
      const overlay = overlayRef.current
      if (!overlay) return
      const from = openerRef.current ?? fabButtonRef.current
      const r = from?.getBoundingClientRect()
      const x = r ? r.left + r.width / 2 : window.innerWidth - 60
      const y = r ? r.top + r.height / 2 : 60
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      const still = prefersReducedMotion()
      const main = document.getElementById('main')

      if (open) {
        wasOpenRef.current = true
        setScrollLocked(true)
        main?.setAttribute('inert', '')
        showFab(true)
        gsap
          .timeline()
          .set(overlay, { autoAlpha: 1 })
          .fromTo(
            overlay,
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${radius}px at ${x}px ${y}px)`, duration: still ? 0 : 1.05, ease: ease.inOut },
          )
          .fromTo(
            '.menu__link-inner',
            { yPercent: 115 },
            { yPercent: 0, duration: still ? 0 : 1.1, stagger: 0.07, ease: ease.out },
            still ? 0 : '-=0.6',
          )
          .fromTo(
            '.menu__reveal',
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: still ? 0 : 0.9, stagger: 0.06, ease: ease.out },
            still ? 0 : '<0.15',
          )
          // focus once the overlay is visible, or the browser ignores it
          .add(() => overlay.querySelector<HTMLElement>('.menu__link')?.focus({ preventScroll: true }), 0.05)
      } else if (wasOpenRef.current) {
        wasOpenRef.current = false
        main?.removeAttribute('inert')
        gsap.to(overlay, {
          clipPath: `circle(0px at ${x}px ${y}px)`,
          duration: still ? 0 : 0.85,
          ease: ease.inOut,
          onComplete: () => {
            gsap.set(overlay, { autoAlpha: 0 })
            setScrollLocked(false)
          },
        })
        if (!scrolledRef.current) showFab(false)
        openerRef.current?.focus({ preventScroll: true })
      }
    },
    { dependencies: [open], scope: overlayRef },
  )

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const openFrom = (el: HTMLElement | null) => {
    openerRef.current = el
    setOpen((o) => !o)
  }

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    if (open) {
      setOpen(false)
      window.setTimeout(() => scrollToId(id), 450)
    } else scrollToId(id)
  }

  const setLang = (target: 'pt' | 'en') => {
    if (lang !== target) toggle()
  }

  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>

      <header className="topbar">
        <a href="#top" className="topbar__brand" onClick={go('top')}>
          <span className="topbar__copy" aria-hidden="true">
            ©
          </span>
          <span className="topbar__flip">
            <span>{profile.name}</span>
            <span aria-hidden="true">{t.hero.role}</span>
          </span>
        </a>

        <nav aria-label="Principal" className="topbar__nav">
          <ul>
            {t.nav.links.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={go(id)}
                  className="topbar__link has-roll"
                  aria-current={active === id ? 'location' : undefined}
                >
                  <Roll text={label} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="topbar__actions">
          <button type="button" className="topbar__link has-roll" onClick={toggle} aria-label={t.nav.langSwitchAria}>
            <Roll text={t.nav.langSwitch} />
          </button>
          <a className="topbar__link topbar__resume has-roll" href={profile.resume} download>
            <Roll text={t.nav.resume} />
            <DownloadSimple weight="bold" aria-hidden="true" />
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="topbar__link topbar__menu has-roll"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => openFrom(menuButtonRef.current)}
          >
            <Roll text={t.nav.menu} />
          </button>
        </div>
      </header>

      <div ref={fabRef} className="fab">
        <Magnetic strength={0.45}>
          <button
            ref={fabButtonRef}
            type="button"
            className={`fab__button ${open ? 'is-open' : ''}`}
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => openFrom(fabButtonRef.current)}
          >
            {/* how much of the page has been read: a hairline track inside the edge, filled clockwise from the top */}
            <svg className="fab__ring" viewBox="0 0 100 100" aria-hidden="true">
              <circle className="fab__track" cx="50" cy="50" r="45" />
              <circle className="fab__progress" cx="50" cy="50" r="45" pathLength={100} transform="rotate(-90 50 50)" />
            </svg>
            <span className="fab__icon" data-magnetic-label aria-hidden="true">
              <span className="fab__line" />
              <span className="fab__line" />
            </span>
          </button>
        </Magnetic>
      </div>

      <div ref={overlayRef} id="menu" className="menu" role="dialog" aria-modal="true" aria-label={t.nav.menu} inert={!open}>
        <div className="menu__inner">
          <nav className="menu__nav" aria-label={t.nav.menu}>
            <ul>
              {t.nav.links.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={go(id)}
                    className={`menu__link has-roll ${active === id ? 'is-current' : ''}`}
                    aria-current={active === id ? 'location' : undefined}
                  >
                    <span className="menu__link-mask">
                      <span className="menu__link-inner">
                        <Roll text={label} />
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <aside className="menu__aside">
            <div className="menu__reveal">
              <p className="menu__label">{t.nav.contact}</p>
              <a className="menu__mail has-roll" href={`mailto:${profile.email}`}>
                <Roll text={profile.email} />
              </a>
              <a className="menu__small has-roll" href={profile.phoneHref}>
                <Roll text={profile.phone} />
              </a>
            </div>
            <div className="menu__reveal">
              <p className="menu__label">{t.nav.socials}</p>
              <ul className="menu__list">
                <li>
                  <a className="menu__small has-roll" href={profile.linkedin} target="_blank" rel="noreferrer">
                    <Roll text="LinkedIn" />
                    <ArrowUpRight weight="bold" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a className="menu__small has-roll" href={profile.github} target="_blank" rel="noreferrer">
                    <Roll text="GitHub" />
                    <ArrowUpRight weight="bold" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a className="menu__small has-roll" href={profile.resume} download>
                    <Roll text={t.nav.resume} />
                    <DownloadSimple weight="bold" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
            <div className="menu__reveal">
              <p className="menu__label">{t.nav.language}</p>
              <div className="lang-switch" role="group" aria-label={t.nav.language}>
                <button type="button" aria-pressed={lang === 'pt'} onClick={() => setLang('pt')}>
                  PT
                </button>
                <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
                  EN
                </button>
              </div>
            </div>
          </aside>

          <div className="menu__foot menu__reveal">
            <span>
              © {YEAR} {profile.name}
            </span>
            <span>{t.hero.based}</span>
          </div>
        </div>
      </div>
    </>
  )
}
