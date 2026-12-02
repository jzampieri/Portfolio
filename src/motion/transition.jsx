import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ScrollTrigger } from './gsap'
import { reducedMotion } from './tokens'
import { closeGate, openGate } from './gate'
import { scrollToTarget, startScroll, stopScroll } from './lenis'
import { createDitherCover, zoomRects } from './pixel'
import { TransitionContext, useTransition } from './transition-context'

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

const viewportRect = () => ({ left: 8, top: 38, width: window.innerWidth - 16, height: window.innerHeight - 46 })

/**
 * Route change, 1-bit style (Docs/architecture.md §5):
 * zoom rects from the clicked item → the page dissolves into paper (Bayer dither) → route swap →
 * the dither clears → the new page's windows open as they come into view.
 */
export function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const canvasRef = useRef(null)
  const dither = useRef(null)
  const busy = useRef(false)
  const mountWaiter = useRef(null)
  const managed = useRef(false)

  useEffect(() => {
    dither.current = createDitherCover(canvasRef.current)
  }, [])

  const pageMounted = useCallback(() => {
    mountWaiter.current?.()
    mountWaiter.current = null
  }, [])

  const go = useCallback(
    async (to, { rect } = {}) => {
      const [path, hash] = to.split('#')
      if (busy.current) return
      if (path === location.pathname) {
        scrollToTarget(hash ? `#${hash}` : 0)
        if (hash) history.replaceState(null, '', `#${hash}`)
        return
      }
      if (reducedMotion()) {
        navigate(to)
        return
      }

      busy.current = true
      managed.current = true
      document.documentElement.classList.add('is-busy')
      closeGate()
      stopScroll()

      if (rect) await zoomRects(rect, viewportRect(), { frames: 8 })
      await dither.current.cover()

      const mounted = new Promise((resolve) => (mountWaiter.current = resolve))
      navigate(to)
      await mounted
      await nextFrame()

      ScrollTrigger.refresh()
      scrollToTarget(hash ? `#${hash}` : 0, { immediate: true })
      startScroll()
      document.documentElement.classList.remove('is-busy')
      await dither.current.uncover()
      openGate()
      busy.current = false
      managed.current = false
    },
    [location.pathname, navigate],
  )

  // Browser back/forward and reduced-motion navigation: reset scroll without a cover.
  useLayoutEffect(() => {
    if (managed.current) return
    if (location.hash) {
      requestAnimationFrame(() => scrollToTarget(location.hash, { immediate: true }))
    } else {
      scrollToTarget(0, { immediate: true })
    }
  }, [location.key, location.hash])

  useEffect(() => {
    if (managed.current) return
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [location.key])

  return (
    <TransitionContext.Provider value={{ go, pageMounted }}>
      {children}
      <canvas ref={canvasRef} className="dither-cover" aria-hidden="true" />
    </TransitionContext.Provider>
  )
}

/** Anchor that routes through the transition but keeps a real href (new tab, a11y). */
export function TransitionLink({ to, zoomFrom, onClick, children, ...rest }) {
  const { go } = useTransition()
  const handle = (e) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    go(to, { rect: zoomFrom?.current?.getBoundingClientRect() })
  }
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  )
}
