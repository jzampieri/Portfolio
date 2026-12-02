import { createContext, useContext, useEffect } from 'react'

export const TransitionContext = createContext(null)

export const useTransition = () => useContext(TransitionContext)

/** Pages call this so the transition knows when the new route is in the DOM. */
export function usePageMounted() {
  const { pageMounted } = useTransition()
  useEffect(() => {
    pageMounted()
  }, [pageMounted])
}
