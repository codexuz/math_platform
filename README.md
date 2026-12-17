# Mathmee — math platform

Maths learning and exam preparation for Uzbekistan: grades 1–4 (a game-like path with a parent
view) and grades 5–11 (Milliy sertifikat, SAT Math, Prezident maktablari, Al-Xorazmiy). Uzbek,
Russian and English.

The product and build plan is in [docs/PLAN.md](docs/PLAN.md).

## Stack

Nuxt 4 · Nuxt UI v4 · Tailwind 4 · @nuxtjs/i18n · KaTeX · mathjs · Drizzle + PostgreSQL (phase 1).
Brand colour: dodger blue `#1E90FF` (scale in `app/assets/css/main.css`).

## Run

```bash
cp .env.example .env   # set NUXT_SESSION_PASSWORD (32+ characters)
npm install
npm run dev            # http://localhost:3000
```

## Checks

```bash
npm run lint
npm run typecheck
npm test               # node:test via tsx (answer checking, formula rendering)
```

## What is here (phase 0)

- Landing page: hero with an app preview, exams, parents and students, how it works, a live
  "try it" question checked by the server, features, parent report, teachers, FAQ.
- Onboarding: exams, name and grade, exam date and target score (kept in a cookie until accounts).
- Student app: dodger-blue sidebar with an exam switcher, home (countdown, score vs target, stats,
  today's plan, topics, next mock), a Duolingo-style practice session, and phone tab bar.
- Maths core: `shared/utils/math-check.ts` (numbers as students write them, expression
  equivalence, choices, order, two-part answers) and `shared/utils/math-text.ts` (KaTeX).
