/** Resolves when the preloader has lifted (or immediately when it is skipped). */
let resolveIntro: () => void = () => {}

export const introReady = new Promise<void>((resolve) => {
  resolveIntro = resolve
})

export const markIntroDone = () => resolveIntro()

const SEEN_KEY = 'jz-intro-seen'

/** The preloader plays once per browser session; returning in the same tab goes straight in. */
export function shouldPlayIntro(reduced: boolean) {
  if (reduced) return false
  try {
    return sessionStorage.getItem(SEEN_KEY) !== '1'
  } catch {
    return true
  }
}

export function rememberIntro() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* storage unavailable */
  }
}
