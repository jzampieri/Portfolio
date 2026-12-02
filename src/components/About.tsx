import { DownloadSimple } from '@phosphor-icons/react'
import { profile } from '../content/site'
import { useLang } from '../lib/i18n'
import { ScrubWords } from './motion/ScrubWords'
import { RevealText } from './motion/RevealText'
import { Magnetic } from './motion/Magnetic'

export function About() {
  const { t } = useLang()
  const a = t.about

  return (
    <section id="sobre" className="section about" aria-labelledby="about-title">
      <div className="about__top">
        <ScrubWords as="h2" id="about-title" className="about__statement" text={a.statement} />
        <div className="about__side">
          <RevealText className="about__body">{a.body}</RevealText>
          <Magnetic className="about__resume" strength={0.3}>
            <a className="btn-round btn-round--ink" href={profile.resume} download>
              <span data-magnetic-label className="btn-round__label">
                <DownloadSimple weight="bold" aria-hidden="true" />
                {a.resume}
              </span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
