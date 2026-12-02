/*
  The loader is plain HTML in index.html (see the script there): it is on screen from the first paint
  and leaves when this app reports the page as built. These helpers are the app's side of that handshake.
*/

declare global {
  interface Window {
    __loader?: { ready: () => void }
    __loaderGone?: boolean
  }
}

let resolveIntro: () => void = () => {}

/** Resolves as the loader's squares start to leave (or at once when there is no loader). */
export const introReady = new Promise<void>((resolve) => {
  resolveIntro = resolve
})

if (typeof window !== 'undefined') {
  if (window.__loaderGone || !document.getElementById('ld')) resolveIntro()
  else window.addEventListener('loader:leave', () => resolveIntro(), { once: true })
}

/** The page is built and measured: the loader may go as soon as everything else has arrived. */
export const signalReady = () => window.__loader?.ready()
