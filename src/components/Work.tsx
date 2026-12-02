import { useId, useRef, useState } from 'react'
import { Plus } from '@phosphor-icons/react'
import { companies, yearOf, type Company } from '../content/site'
import { useLang } from '../lib/i18n'
import { enter, gsap, ScrollTrigger, useGSAP, FINE_POINTER, MOTION_OK } from '../lib/gsap'
import { RevealText } from './motion/RevealText'

function Row({
  company,
  index,
  onHover,
}: {
  company: Company
  index: number
  onHover: (index: number | null) => void
}) {
  const { t } = useLang()
  const w = t.work
  const role = w.roles[company.slug]
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const itemRef = useRef<HTMLLIElement>(null)

  // Opening a company: the summary, each bullet and the stack arrive one after another.
  useGSAP(
    () => {
      if (!open) return
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.fromTo(
          '.job__summary, .job__bullets li, .job__stack .pill',
          { autoAlpha: 0, y: 22 },
          { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.045, delay: 0.12 },
        )
      })
    },
    { scope: itemRef, dependencies: [open], revertOnUpdate: true },
  )
  const period = `${yearOf(company.start)} / ${company.end ? yearOf(company.end) : w.now}`

  return (
    <li ref={itemRef} className={`job ${open ? 'is-open' : ''}`} onPointerEnter={() => onHover(index)}>
      <button
        type="button"
        className="job__row"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="job__fill" aria-hidden="true" />
        <span className="job__company">
          <img className="job__logo" src={company.logo} alt="" width={40} height={40} loading="lazy" />
          {company.name}
        </span>
        <span className="job__role">{role.title}</span>
        <span className="job__period">{period}</span>
        <span className="job__toggle" aria-hidden="true">
          <Plus weight="bold" />
        </span>
        <span className="sr-only">{open ? w.collapse : w.expand}</span>
      </button>

      <div
        id={panelId}
        className="job__panel"
        inert={!open}
        onTransitionEnd={(e) => {
          if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh()
        }}
      >
        <div className="job__panel-inner">
          <p className="job__summary">{role.summary}</p>
          <ul className="job__bullets">
            {role.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <ul className="pills job__stack">
            {company.stack.map((s) => (
              <li key={s} className="pill">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  )
}

export function Work() {
  const { t } = useLang()
  const w = t.work
  const rootRef = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const hoverRef = useRef<(i: number | null) => void>(() => {})

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        enter(
          '.job',
          { autoAlpha: 0, y: 40 },
          { duration: 1.1, stagger: 0.08, scrollTrigger: { trigger: '.jobs', start: 'top 85%', once: true } },
        )
      })

      /* A preview card trails the cursor across the list and slides to the hovered company. */
      mm.add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
        const card = cardRef.current
        const list = rootRef.current?.querySelector<HTMLElement>('.jobs')
        if (!card || !list) return
        const xTo = gsap.quickTo(card, 'x', { duration: 0.7, ease: 'power3.out' })
        const yTo = gsap.quickTo(card, 'y', { duration: 0.7, ease: 'power3.out' })
        const slides = card.querySelector<HTMLElement>('.preview__slides')

        const move = (e: PointerEvent) => {
          xTo(e.clientX)
          yTo(e.clientY)
        }
        const enter = (e: PointerEvent) => {
          gsap.set(card, { x: e.clientX, y: e.clientY })
          gsap.to(card, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' })
        }
        const leave = () => {
          gsap.to(card, { scale: 0, autoAlpha: 0, duration: 0.4, ease: 'power3.in', overwrite: 'auto' })
        }
        /* Each row fills with ink from the edge the cursor came in through, and drains out the edge it leaves by. */
        const rows = gsap.utils.toArray<HTMLElement>('.job__row')
        const edge = (row: HTMLElement, y: number) => {
          const r = row.getBoundingClientRect()
          return y < r.top + r.height / 2 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)'
        }
        const fills = rows.map((row) => {
          const fill = row.querySelector<HTMLElement>('.job__fill')
          const on = (e: PointerEvent) => {
            row.classList.add('is-filled')
            gsap.fromTo(
              fill,
              { clipPath: edge(row, e.clientY) },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'expo.out', overwrite: true },
            )
          }
          const off = (e: PointerEvent) => {
            row.classList.remove('is-filled')
            gsap.to(fill, { clipPath: edge(row, e.clientY), duration: 0.45, ease: 'expo.out', overwrite: true })
          }
          row.addEventListener('pointerenter', on)
          row.addEventListener('pointerleave', off)
          return () => {
            row.removeEventListener('pointerenter', on)
            row.removeEventListener('pointerleave', off)
          }
        })

        hoverRef.current = (i) => {
          if (i === null || !slides) return
          gsap.to(slides, { yPercent: -100 * i, duration: 0.6, ease: 'expo.out', overwrite: true })
        }

        gsap.set(card, { scale: 0, autoAlpha: 0, xPercent: -50, yPercent: -50 })
        list.addEventListener('pointermove', move)
        list.addEventListener('pointerenter', enter)
        list.addEventListener('pointerleave', leave)
        return () => {
          list.removeEventListener('pointermove', move)
          list.removeEventListener('pointerenter', enter)
          list.removeEventListener('pointerleave', leave)
          fills.forEach((fn) => fn())
          hoverRef.current = () => {}
        }
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="trabalho" className="section work" aria-labelledby="work-title">
      <RevealText as="h2" id="work-title" className="section-title">
        {w.title}
      </RevealText>

      <div className="jobs-head" aria-hidden="true">
        <span>{w.cols.company}</span>
        <span>{w.cols.role}</span>
        <span>{w.cols.period}</span>
      </div>

      <ul className="jobs">
        {companies.map((c, i) => (
          <Row key={c.slug} company={c} index={i} onHover={(idx) => hoverRef.current(idx)} />
        ))}
      </ul>

      {/* The logo tile is the card: no frame around it, shown at its own square size. */}
      <div ref={cardRef} className="preview" aria-hidden="true">
        <div className="preview__window">
          <div className="preview__slides">
            {companies.map((c) => (
              <img key={c.slug} className="preview__logo" src={c.logo} alt="" width={192} height={192} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
