# Mathmee — math platform

Entrance-exam preparation for Uzbekistan's specialised schools: the Presidential Schools
(screening and main exam), Al-Xorazmiy and Mirzo Ulug‘bek. Grades 4–8, in Uzbek, Russian and
English. The layouts and flows follow the entrance-exam sites students already use (see
[docs/research/ziyoly.md](docs/research/ziyoly.md)); the brand, art and questions are our own.

The product and build plan is in [docs/PLAN.md](docs/PLAN.md).

## Stack

Nuxt 4 · Nuxt UI v4 · Tailwind 4 · @nuxtjs/i18n · KaTeX · mathjs · Drizzle + PostgreSQL (phase 1).
Brand colour: dodger blue `#1E90FF` (scale in `app/assets/css/main.css`).

## Run

```bash
cp .env.example .env   # set NUXT_SESSION_PASSWORD (32+ characters) and DATABASE_URL
npm install
npm run db:migrate
npm run db:seed        # school templates, topics, 758 questions and 12 tests
npm run dev            # http://localhost:3000
```

`npm run db:seed -- --fresh` rebuilds the school bank and its tests (it deletes attempts on them).
`npm run db:seed:ms` is the older Milliy sertifikat seed, kept for existing data.

## Checks

```bash
npm run lint
npm run typecheck
npm test               # node:test via tsx (answer checking, formula rendering, generators)
```

## School-entrance prep

- **Formats** (`scripts/seed-prep.ts`, scored as a percentage):

  | Template | Time | Sections |
  |---|---|---|
  | `pm-screen` | 60 min | Maths 1–30 |
  | `pm-main` | 130 min | Critical thinking 1–16, Problem solving 17–40, English 41–80 |
  | `ax` | 90 min | Maths 1–30, English 31–45 |
  | `mu` | 90 min | Maths 1–30, English 31–45 |

- **Questions** (`scripts/prep/`):
  - 26 maths generators, each drawing its own SVG figure from its numbers;
  - 24 critical-thinking claims, each asked as "support" and "weaken";
  - 12 reading texts and grammar and vocabulary items.
  - Question types: `single`, `multi` (tick all) and `blanks` (boxes inside the text, with an
    optional key pad, marked box by box).
- **Art**: `public/img/prep/` holds the mascot poses, school badges, section icons and picture
  sprites. They were generated with kie.ai and cut out to transparent WebP.
- **Test runner** (`app/pages/app/mocks/[id].vue`):
  - wide screens show every question in one column, with a sticky sidebar for the clock,
    progress grid, counts and finish button;
  - phones show one question at a time.
  - After finishing, a star rating is asked (`POST /api/tests/:id/rate`) and the results list
    every question with its explanation.
- **Reward effects**:
  - `useRewardFx` draws XP sparks and coins flying into the top-bar counters on one canvas;
  - `FxBar` is a canvas progress bar;
  - the daily XP goal fires canvas confetti when it is reached.

## Earlier phase 0 notes

- Landing page: hero with an app preview, exams, parents and students, how it works, a live
  "try it" question checked by the server, features, parent report, teachers, FAQ.
- Onboarding: exams, name and grade, exam date and target score (kept in a cookie until accounts).
- Student app: dodger-blue sidebar with an exam switcher, home (countdown, score vs target, stats,
  today's plan, topics, next mock), a Duolingo-style practice session, and phone tab bar.
- Maths core: `shared/utils/math-check.ts` (numbers as students write them, expression
  equivalence, choices, order, two-part answers) and `shared/utils/math-text.ts` (KaTeX).
