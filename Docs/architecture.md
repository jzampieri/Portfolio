# Arquitetura: Portfolio Julio Zampieri (v3, 1-bit)

> Estrutura do site, cenas, sistema de motion, stack e organização do código.
> **v3 (13/10/2026):** a direção visual mudou de "Notion premium colorido" para **bitmap 1-bit, estilo Mac clássico**. O motivo foi que a v2 ficou exagerada: muitas cores e muitos efeitos ao mesmo tempo. O [`design.md`](./design.md) (Notion) deixa de ser a base visual; os tokens agora vivem em `src/styles/tokens.css`.

---

## 1. Direção

**Conceito:** o portfolio é uma *área de trabalho 1-bit*. Cada seção é uma janela ou um diálogo, e o conteúdo se "redesenha" como numa tela de 1984. A metáfora conversa com o trabalho do Julio: sistemas, eventos e infraestrutura.

**Regras de elegância** (o que corrige a v2):
1. **Duas cores só:** tinta (`#000`) e papel (`#fff`). Todo "cinza" é um padrão de pontilhado (dither). Existe um modo **vídeo inverso** opcional no menu.
2. **Uma animação por vez.** Janelas que entram juntas na tela fazem fila (`dur.queue`). Nada de loops simultâneos.
3. **Motion em degraus, não deslizando:** zoom rects, digitação, listas populando e `steps()`. A tela redesenha; ela não flutua.
4. **Tipografia contida:** Geist Pixel só em títulos e interface; Geist Mono no texto corrido, para manter a leitura confortável.
5. **Interação instantânea:** hover e clique invertem as cores na hora, sem easing, como no Mac original.

**Referências de linguagem:** janela com barra listrada, caixa de fechar e sombra dura de 2px; botão padrão com anel duplo; Finder em modo lista; diálogo de alerta; painel de controle com group boxes; barra de memória do "Sobre este Mac"; ditherização Atkinson nas imagens. Todos os ícones e cursores são desenhos originais, pixel a pixel, em `src/components/ui/pixels.js`. Nada de logo ou arte da Apple.

---

## 2. Stack

| Camada | Escolha |
|---|---|
| Build | Vite 8 + React 19 (JSX) |
| Rotas | react-router (`/`, `/work/:slug`, `/en/...`, 404) |
| Motion | GSAP 3 + `@gsap/react` (ScrollTrigger, SplitText, DrawSVG, MotionPath) |
| Scroll | Lenis, dirigido pelo ticker do GSAP |
| Fontes | `@fontsource-variable/geist-pixel` (títulos/UI) e `@fontsource-variable/geist-mono` (texto) |
| Estilo | CSS Modules + custom properties (`tokens.css`) |
| Lint | oxlint |

---

## 3. Mapa do site

| Cena (id) | Elemento 1-bit | Animação principal |
|---|---|---|
| Boot (1ª visita da sessão) | Ícone de terminal + diálogo "Bem-vindo" | Ícone aparece → zoom rects abrem o diálogo → título digita → barra enche em blocos → a tela se dissolve em pontilhado Bayer |
| `inicio` | Área de trabalho: janela `julio.app` + ícones (Trabalho, Sistema, Contato, Currículo.pdf) | Ícones aparecem um a um → a janela abre com zoom rects *a partir do ícone* → o nome digita, com cursor piscando |
| `sobre` | Janela "Sobre este engenheiro" + alerta com a citação | Parágrafos redesenham linha a linha; a **trajetória vira uma barra de memória**: 1 célula por mês, 1 padrão de pontilhado por empresa |
| `resultados` | Janela com 3 colunas | Números contam em degraus; barras antes/depois enchem célula a célula |
| `trabalho` | Finder em modo lista (uma pasta por empresa) | Linhas populam; abrir uma pasta faz zoom rects da linha até a tela e abre o case |
| `sistema` | Janela com o diagrama de um pedido atravessando o sistema | **Única cena fixa** (desktop): cada passo de scroll redesenha uma conexão em degraus e inverte o serviço atual; no fim, pacotes quadrados "saltam" pelas linhas |
| `stack` | Painel de controle com group boxes | Checkboxes marcam um a um |
| `formacao` | Janela FIAP com barra de progresso + lista de certificações | Barra em blocos até o % real do curso |
| `contato` | Diálogo "Vamos conversar?" | O botão padrão copia o e-mail e responde no próprio rótulo ("Copiado!") |
| Case `/work/:slug` | Pilha de janelas: cabeçalho, Contexto, O que eu fiz, Resultado, alerta "O que ficou" | Logo da empresa ditherizado (Atkinson) e "escaneado" linha a linha; janelas abrem em fila no scroll |
| 404 | Diálogo de erro de sistema com bomba | "Reiniciar" volta para o início |

**Interface global:** barra de menu fixa com marca JZ, seções (a seção visível fica invertida), menu pull-down no celular, inverter cores, PT/EN, currículo e relógio de São Paulo. O cursor é uma seta pixel, vira mão em links e ampulheta durante transições (só CSS, sem JS). O footer é uma faixa pontilhada.

---

## 4. Sistema de motion

Fonte única: `src/motion/tokens.js` (tempos) e `src/motion/pixel.js` (primitivas).

| Primitiva | O que faz | Onde |
|---|---|---|
| `zoomRects(from, to)` | Rastro de 7–8 retângulos crescendo de um ponto até a janela (35 ms por quadro) | Abertura de toda janela; abertura de case a partir da linha clicada |
| `createDitherCover()` | Canvas em tela cheia que dissolve com matriz Bayer 8×8 (células de 8px, 16 degraus) | Transição de rota; saída do boot |
| `typeOn(el)` | Caracteres aparecem um a um (só `visibility`, sem fade) | Títulos `[data-type]` |
| `linesOn(el)` | Linhas de um parágrafo aparecem uma a uma | `[data-lines]` |
| `appear(els)` | Itens aparecem em ordem, 70 ms cada | `[data-appear]`, células `[data-cell]`, checks `[data-tick]` |
| `countUp` | Contador com `steps(12)` | `[data-counter]` |
| `DitherImage.scan()` | Imagem 1-bit (Atkinson) revelada linha a linha | Logo no case |

**Orquestração** (`src/motion/hooks.js`): `useReveal(scope)` cria um ScrollTrigger por `[data-window]`. Ao entrar na tela, a janela entra na **fila** (`dur.queue = 0.55s` entre janelas), abre com zoom rects e então roda `windowContents()`: títulos digitam → parágrafos e listas → contadores, barras e checks.

**Transição de rota** (`src/motion/transition.jsx`): zoom rects do item clicado → dissolve para papel → troca de rota → dissolve de volta → as janelas da nova página abrem. O cursor fica em ampulheta durante a troca.

**Movimento reduzido:** com `prefers-reduced-motion` ativo, tudo aparece pronto: sem boot, sem zoom, sem dissolve, contadores no valor final e a cena Sistema estática com o diagrama completo.

---

## 5. Estrutura de pastas

```
src/
  main.jsx                 fontes, tokens, vídeo inverso salvo
  App.jsx                  rotas, Boot, MenuBar, Footer
  styles/tokens.css        tinta/papel, padrões de dither, tipografia, geometria
  styles/base.css          reset, cursores pixel, caret, camadas de zoom/dither
  motion/
    gsap.js                registro único dos plugins
    tokens.js              tempos e media queries
    pixel.js               zoomRects, dither Bayer, typeOn, linesOn, appear
    hooks.js               useReveal (fila de janelas), windowContents, openWindow
    transition.jsx         transição de rota + TransitionLink
    lenis.js, gate.js, counter.js, transition-context.js
  components/
    ui/                    Window, Dialog, Button, BlockBar, Check, PixelIcon, DitherImage, Counter, pixels.js
    global/                Boot, MenuBar, Footer
    scenes/                Hero, About, Results, Work, System, Stack, Education, Contact
  pages/                   Home, Case, NotFound
  content/                 profile.js (empresas, datas, diagrama), pt.js, en.js
public/cursors/            arrow.svg, hand.svg, wait.svg (gerados de pixels.js)
```

---

## 6. Status e pendências

**Feito na v3:** todas as cenas acima, PT/EN, vídeo inverso, cursores pixel, 404 e transições. Verificado no navegador em 1100×740 e 375×812, sem rolagem horizontal. Lint e build limpos.

**Pendências:**
- Revisar o texto dos 4 cases (`cases` em `src/content/pt.js` e `en.js`). Ainda são rascunhos derivados do conteúdo antigo.
- Imagem Open Graph em PNG 1200×630, com estética 1-bit.
- Bundle de JS em ~166 kB gzip; dá para reduzir trocando o react-router por um roteador mínimo.
- Testar em celulares reais e com movimento reduzido ativo no sistema.
- Pré-render das rotas para SEO.
