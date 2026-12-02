import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist-pixel'
import '@fontsource-variable/geist-mono'
import './styles/tokens.css'
import './styles/base.css'
import App from './App.jsx'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// Windows and list items start hidden only when JS runs and motion is allowed.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-motion')
}

// Inverse video is opt-in from the menu bar (1-bit is ink on paper by default); the choice persists.
let inverted = false
try {
  inverted = localStorage.getItem('jz:invert') === 'true'
} catch {
  /* storage blocked — start in normal video */
}
document.documentElement.dataset.invert = String(inverted)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
