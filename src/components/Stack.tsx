import { useRef, useState } from 'react'
import { companies, companyName, toolLabel, toolRows, type Tool } from '../content/site'
import { useLang } from '../lib/i18n'
import { enter, gsap, ScrollTrigger, useGSAP, MOTION_OK, REDUCED } from '../lib/gsap'
import { RevealText } from './motion/RevealText'

type Active = { row: number; index: number } | null

function ToolIcon({ tool }: { tool: Tool }) {
  if (!tool.icon) return null
  return (
    <svg className="tool__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={tool.icon.path} />
    </svg>
  )
}

export function Stack() {
  const { t, lang } = useLang()
  const s = t.stack
  const [active, setActive] = useState<Active>(null)
  const rootRef = useRef<HTMLElement>(null)
  /** Per-row target speed: 1 running, 0 paused under the cursor or keyboard focus. */
  const holdRef = useRef<number[]>(toolRows.map(() => 1))

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        /* Three belts of tools, alternating direction; scrolling pushes them faster. */
        const tracks = gsap.utils.toArray<HTMLElement>('.tools__track')
        const wrap = gsap.utils.wrap(-50, 0)
        const state = tracks.map((_, i) => ({ x: -i * 9, speed: 1, dir: i % 2 === 0 ? -1 : 1 }))
        const setters = tracks.map((el) => gsap.quickSetter(el, 'xPercent'))
        let boost = 0
        let scrollDir = 1

        const tick = (_time: number, dt: number) => {
          state.forEach((st, i) => {
            st.speed += (holdRef.current[i] - st.speed) * 0.08
            st.x = wrap(st.x + st.dir * scrollDir * 0.0022 * dt * st.speed * (1 + boost))
            setters[i](st.x)
          })
          boost *= 0.92
        }
        gsap.ticker.add(tick)

        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            scrollDir = self.direction
            boost = Math.min(4, Math.abs(self.getVelocity()) / 500)
          },
        })

        enter(
          '.tools__row',
          { xPercent: (i: number) => (i % 2 === 0 ? 12 : -12), autoAlpha: 0 },
          { duration: 1.4, stagger: 0.12, scrollTrigger: { trigger: '.tools', start: 'top 85%', once: true } },
        )

        return () => gsap.ticker.remove(tick)
      })

      mm.add(REDUCED, () => {
        rootRef.current?.classList.add('is-still')
        return () => rootRef.current?.classList.remove('is-still')
      })
    },
    { scope: rootRef },
  )

  const hold = (row: number, value: number) => {
    holdRef.current[row] = value
  }

  const where = (tool: Tool) => {
    if (tool.usedAt === 'all') return { text: s.everywhere, logos: companies }
    if (!tool.usedAt.length) return { text: s.study, logos: [] }
    const names = tool.usedAt.map(companyName)
    const joined = names.length > 1 ? `${names.slice(0, -1).join(', ')} ${lang === 'pt' ? 'e' : 'and'} ${names.at(-1)}` : names[0]
    return { text: `${s.usedAt} ${joined}`, logos: companies.filter((c) => (tool.usedAt as string[]).includes(c.slug)) }
  }

  const current = active ? toolRows[active.row][active.index] : null
  const info = current ? where(current) : null

  return (
    <section ref={rootRef} id="stack" className="section stack" aria-labelledby="stack-title">
      <div className="stack__head">
        <RevealText as="h2" id="stack-title" className="section-title">
          {s.title}
        </RevealText>
      </div>

      <div className={`tools ${active ? 'has-active' : ''}`}>
        {toolRows.map((row, r) => (
          <div
            key={r}
            className={`tools__row tools__row--${r + 1}`}
            onPointerEnter={() => hold(r, 0)}
            onPointerLeave={() => {
              hold(r, 1)
              setActive(null)
            }}
            onFocus={() => hold(r, 0)}
            onBlur={() => hold(r, 1)}
          >
            <ul className="tools__track">
              {[0, 1].map((copy) =>
                row.map((tool, i) => {
                  const isActive = active?.row === r && active.index === i
                  return (
                    <li key={`${copy}-${i}`} className={copy === 1 ? 'tools__dup' : undefined} aria-hidden={copy === 1}>
                      <button
                        type="button"
                        tabIndex={copy === 1 ? -1 : 0}
                        className={`tool ${isActive ? 'is-active' : ''}`}
                        onPointerEnter={() => setActive({ row: r, index: i })}
                        onFocus={() => setActive({ row: r, index: i })}
                        onBlur={() => setActive(null)}
                        onClick={() => setActive({ row: r, index: i })}
                        aria-describedby="tool-where"
                      >
                        <ToolIcon tool={tool} />
                        {toolLabel(tool, lang)}
                      </button>
                    </li>
                  )
                }),
              )}
            </ul>
          </div>
        ))}
      </div>

      <div className="where" id="tool-where" aria-live="polite">
        {current && info ? (
          <>
            <span className="where__tool">{toolLabel(current, lang)}</span>
            <span className="where__text">{info.text}</span>
            {info.logos.length > 0 && (
              <span className="where__logos">
                {info.logos.map((c) => (
                  <img key={c.slug} src={c.logo} alt="" width={32} height={32} />
                ))}
              </span>
            )}
          </>
        ) : (
          <span className="where__hint">{s.intro}</span>
        )}
      </div>
    </section>
  )
}
