import { useEffect, useState } from 'react'
import { useLang } from '../../hooks/useLang'
import { profile } from '../../content/profile'
import { Button } from '../ui/Button'
import { PixelIcon } from '../ui/PixelIcon'
import { Dialog } from '../ui/Window'
import styles from './Contact.module.css'

/** Contact as a dialog. The default button copies the e-mail and answers in its own label. */
export function Contact() {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(id)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <section id="contato" className={`container ${styles.contact}`} data-scene="contato">
      <Dialog icon={<PixelIcon name="envelope" scale={4} />} className={styles.dialog}>
        <h2 className={styles.title} data-type>
          {t.contact.title}
        </h2>
        <p className={styles.body} data-appear>
          {t.contact.body}
        </p>
        <p className={styles.mail} data-appear>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
        <div className={styles.buttons} data-appear>
          <Button isDefault onClick={copy} aria-live="polite">
            {copied ? t.contact.copied : t.contact.copy}
          </Button>
          {t.contact.links.map((l) => (
            <Button key={l.label} href={l.href} external={l.external} download={l.download}>
              {l.label}
            </Button>
          ))}
        </div>
      </Dialog>
    </section>
  )
}
