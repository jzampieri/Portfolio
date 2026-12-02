# Julio Zampieri — Portfolio

Portfolio pessoal em estética **bitmap 1-bit** (Mac clássico): React 19 + Vite, motion em GSAP (ScrollTrigger, SplitText, DrawSVG, MotionPath), scroll com Lenis e fontes Geist Pixel / Geist Mono.

- Arquitetura, cenas e sistema de motion: [`Docs/architecture.md`](Docs/architecture.md)

## Rodando

```bash
npm install
npm run dev
```

`npm run build` gera o site estático em `dist/`. `npm run lint` roda o oxlint.

## Onde mexer

| O quê | Onde |
|---|---|
| Textos (PT/EN), cases, métricas | `src/content/pt.js`, `src/content/en.js` |
| Empresas, datas, diagrama da cena Sistema | `src/content/profile.js` |
| Ícones e cursores (pixel art) | `src/components/ui/pixels.js` |
| Tinta, papel, pontilhados, tipo | `src/styles/tokens.css` |
| Tempos de animação | `src/motion/tokens.js` |
| Zoom rects, dither, digitação | `src/motion/pixel.js` |
| Transição de página | `src/motion/transition.jsx` |

## Deploy

SPA com fallback para `index.html`: `vercel.json` (Vercel) e `public/_redirects` (Netlify) já estão configurados.
