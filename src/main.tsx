import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/sections.css'
import App from './App.tsx'

/*
  Build the page only once Geist is in (it is preloaded, so this is usually immediate). Text is split
  into lines and letters for the reveals, and every scroll trigger is measured, at the first render:
  doing that with fallback type means doing it all again when the font swaps, which was the stutter.
  The loader covers the wait, and a cap keeps a slow font from holding the page.
*/
const fontsIn = document.fonts
  ? Promise.race([
      Promise.all([document.fonts.load('500 1em "Geist Variable"'), document.fonts.load('400 1em "Geist Mono Variable"')]),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]).catch(() => {})
  : Promise.resolve()

fontsIn.then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
