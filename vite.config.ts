import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Pre-bundle every GSAP entry together so they share one core instance.
    include: [
      'gsap',
      'gsap/ScrollTrigger',
      'gsap/SplitText',
      'gsap/MotionPathPlugin',
      '@gsap/react',
      'lenis',
      '@phosphor-icons/react',
      'simple-icons',
    ],
  },
})
