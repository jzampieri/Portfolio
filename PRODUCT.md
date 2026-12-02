# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and engineering leads, in Brazil and abroad, deciding whether to put Julio Zampieri into a hiring process for back-end / integration roles. They arrive from LinkedIn, a résumé or a referral, scan for seniority, stack and proof of impact, and leave with a contact action (e-mail, LinkedIn, résumé PDF). Secondary: peers and potential collaborators curious about how he thinks about systems.

## Product Purpose

Personal portfolio of a back-end software engineer (C#/.NET, Java, distributed systems, integrations). Success: a visitor understands within one viewport who he is and what he builds, finds measured results and the companies he worked for without digging, and reaches a contact action.

## Positioning

The systems he builds move money, orders and calls across companies, countries and carriers: debt-negotiation platform, OpenDelivery integrations during Keeta's Brazil launch, carrier systems for the CALA region at Amdocs. Four companies in roughly four years, each one with a concrete, measured outcome.

## Operating Context

- Bilingual: Portuguese is the default, English via a toggle. Same structure in both languages.
- Visited on desktop (recruiters at work) and on phones (LinkedIn app link-outs).
- Résumé PDF download is part of the evaluation ritual.

## Capabilities and Constraints

- Stack: existing scaffold is Vite + React + TypeScript (branch `new-version`). GSAP requested for motion.
- Single-page portfolio; anchor sections.
- Deploy target not stated (previous site lived on Vercel at zampieridev.vercel.app; a `_redirects` file once suggested Netlify). Undecided.

## Brand Commitments

- Name: Julio Zampieri. Visual direction requested by the user: brutalism with bento used only sometimes, heavy animation, premium feel.
- Standing preference (user, 2026-12-02): premium, never retro. No pixel art, dither, barcodes or object metaphors. References: Dennis Snellenberg and Rauno / Linear. Light theme.
- Voice: direct, first person, specific. Personality comes from real facts (domains, places, side projects), not from aphorisms; the user rejected the "Ninguém lembra do código bonito" quote as generic (2026-12-02).

## Evidence on Hand

All factual content lives on branch `main` in `src/content/site.ts` (PT + EN), confirmed current by the user:
- Roles: Amdocs (Software Engineer, 05/2026 to now, CALA region), Keeta Delivery Brasil (Senior API Integration Analyst, 12/2025 to 05/2026), Rede Decisão (Software Engineer, 04/2025 to 12/2025), CG Contadores (Junior Software Engineer, 04/2024 to 04/2025).
- Metrics: default rate 8% → 3.6% (Rede Decisão); 100% connection stability after the microservices rollout (Keeta; user confirmed 100%, not 99.98%); −27% technical onboarding time (Keeta).
- Stack groups, education (Bachelor of Software Engineering, FIAP, 2023 to 2026, graduated; user confirmed 2026-12-02), ten certifications.
- Side projects exist on GitHub, but the user does not want personal projects shown on the portfolio (2026-12-02).
- Company logos: `public/logos/*.webp` on `main`. Résumé: `public/curriculum.zampieri.pdf` on `main`.
- Contact: contact.zampieri@gmail.com, +55 (11) 99129-2785, github.com/jzampieri, linkedin.com/in/julio-cesar-zampieri-3257b6267.
- GitHub: 59 public repositories, mostly C#, Java, Python, TypeScript (coursework and personal projects).
- No testimonials, no client quotes, no press. Do not invent any.
- Photo: none on the site (user, 2026-12-02: "pode tirar minha foto"). `public/photo/julio.jpg` is unused.

## Product Principles

1. Proof before adjectives: every claim is a company, a date or a measured number.
2. One viewport tells who, what and how to reach him.
3. Bilingual parity: nothing exists in one language only.
4. Motion serves reading order and feedback; content stays readable without it (reduced motion).

## Accessibility & Inclusion

WCAG AA contrast, full keyboard navigation, `prefers-reduced-motion` respected on every animation.
