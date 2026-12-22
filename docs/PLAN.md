# Math platform: product and build plan

The app is now called **Bötaloğim** and its mascot is Böta, a baby camel; this plan keeps the first names. Working name **Mathmee** (a sibling of Mockmee). The name lives in one place (`app/app.config.ts`,
`nuxt.config.ts` `siteName`) so it can change later.

## 1. What we are building

A math learning and exam-preparation platform for Uzbekistan, in Uzbek (Latin), Russian and English.

| Track | Who | What they get | Model to learn from |
|---|---|---|---|
| **Kids** | Grades 1–4, bought by a parent | Free diagnostic, a daily path of short tasks at the child's real level, video explanations, rewards, a parent view | Qalan |
| **Exam prep** | Grades 5–11 and school leavers | Pick an exam and date, a daily study plan, practice by topic, full mock exams with real scoring, mistakes, analytics, AI tutor | Makon AI |
| **Teachers & centres** | Tutors, schools, learning centres | Classes, homework from our bank, class analytics | Makon "For schools", Exode |
| **Admin** | Us | Question bank editor, exam templates, content import, users, payments | — |

### Exams covered (one template each)

| Exam | Grades | Notes |
|---|---|---|
| **Milliy sertifikat — Matematika** | 9–11, leavers | First. Multiple choice plus written answers with parts (a)/(b). Count, time and scaling **to be confirmed from the official UzBMB specification** before the template is final. |
| **Prezident maktablari** (entrance) | 4–8 | Screening: 30 maths questions, 60 min. Main exam: critical thinking 16 + problem solving 24 + English 40, 130 min. Seen in Ziyoly mocks ([research](research/ziyoly.md)); check against the official PIIMA spec. |
| **Al-Xorazmiy / Mirzo Ulug'bek** (entrance) | 4–8 | Maths 30 + English 15, 90 min, single and multiple choice, mostly with diagrams. Seen in Ziyoly mocks; check against the official spec. |
| **SAT Math (Digital)** | 9–12 | 2 adaptive modules × 22 questions, 35 min each; multiple choice and student-produced answers (grid-in); on-screen graphing calculator. |
| **Al-Beruniy** | — | Which institution and exam is meant is still open. |

Rule: no exam format is hard-coded in components. Every exam is data (an `exam_template`), so a change
in the official format is an admin edit, not a release.

## 2. Design direction

Eye-catching like Qalan and Makon, but our own.

- **Colour:** this section describes the first look; the current one is in `docs/DESIGN.md`.
  Dodger blue `#1E90FF` was the brand. A full scale (50–950) is defined in
  `app/assets/css/main.css`. Large blue surfaces (hero, kids path) use 500; text-carrying buttons use
  600 so white text passes WCAG AA. Sunny yellow `#FFC531` with dark navy text is the big
  call-to-action (Qalan's trick: readable and loud). Green for correct, coral for wrong, orange for
  streaks, gold for XP.
- **Type:** *Onest* (Latin + Cyrillic, geometric, modern) for everything; numbers in tabular figures
  on scores and timers.
- **Shapes:** 16–24px rounded cards, chunky buttons that press down (as in Mockmee's playful layer),
  floating math shapes (π, ÷, triangles, circles) as decoration on marketing pages.
- **Mascot:** *Piko*, a round blue character with a π on its belly. Appears on onboarding, empty
  states, celebrations and the kids' path. Pure SVG, no image files.
- **Two modes:** the playful app layer, and a calm **exam mode** (plain cards, no mascot, a timer,
  exactly like the real exam screen) for mocks.
- **Mobile first:** every page is designed at 390px first. Students get a bottom tab bar on phones
  and a sidebar from `lg`. Kids get big touch targets (min 56px) and an on-screen number pad.
- **Dark mode** for the student app; marketing pages stay light.

## 3. Information architecture

### Public site
- `/` landing: two audiences (parents of kids / exam students), exams, how it works, features,
  parent view, teachers, pricing teaser, FAQ.
- `/exams/{exam}`: one page per exam (format, tips, free sample test).
- `/tools/{calculator}`: free score calculators (Milliy sertifikat, SAT) — search traffic.
- `/topics/{grade}/{topic}`: public skill catalogue (IXL style) — search traffic.
- `/diagnostic`: free diagnostic without an account.
- `/pricing`, `/teachers`, `/login`, `/signup`.

### Student app (exam prep) — sidebar with an exam switcher on top
- **Home:** greeting, *Start today's session*, countdown to exam date, current vs target score,
  4 stat tiles (solved, accuracy, study time, active days), today's plan checklist.
- **Practise:** Topic drills · Question bank · Mock exams · Predicted tests
- **Learn:** Lessons (video + text) · My classes
- **Progress:** Mistakes & saved · Analytics
- AI tutor (later), streak and XP in the header.

### Kids app (grades 1–4)
- A path map of units and lessons, a daily set of 10–15 tasks, stars and a character shop,
  number pad input, read-aloud for every task. No ads, no chat.

### Parent app
- One parent account owns one or more children. Progress, time spent, weak topics, weekly report
  on Telegram.

### Teacher
- Classes, invite by code, assign practice/mocks from the bank (exam or practice mode), class
  analytics by topic.

### Admin
- Question bank (LaTeX editor with live preview, figures, solutions, tags, difficulty), topic tree,
  exam templates and scoring tables, mocks, import from PDF/Word, users, payments.

## 4. Data model (first version)

```
users            id, phone, email, name, role (student|parent|teacher|admin), locale, grade, created_at
children         id, parent_id → users, name, grade, avatar        (kids track, no own login)
goals            user_id, exam_key, exam_date, target_score, current_score
topics           id, parent_id, grade_from, grade_to, slug, name{uz,ru,en}, order      (tree: strand → topic → skill)
questions        id, topic_id, type, stem (markdown + LaTeX), options jsonb, answer jsonb,
                 solution (markdown + LaTeX), figure_url, difficulty 1–5, exam_keys[], source, status
exam_templates   key, name, sections jsonb (count, time, types, adaptive?), scoring jsonb (raw → scaled)
tests            id, exam_key, title, kind (mock|predicted|practice), question_ids / module plan
attempts         id, user_id, test_id|null, mode (exam|practice|drill|daily), started_at, finished_at, score jsonb
answers          attempt_id, question_id, given jsonb, correct bool, time_ms
mastery          user_id, topic_id, level 0–1, attempts, updated_at      (drives the daily plan)
plans            user_id, day, items jsonb (topic drill, lesson, mock), done
xp_events        user_id, amount, reason, at;  streaks via daily rollup
classes, class_members, assignments            (teachers)
orders, subscriptions                          (Click / Payme, phase 3)
```

### Question types
`single` (A–D), `multi`, `numeric` (integer/decimal with tolerance), `fraction`, `expression`
(checked for equivalence), `grid_in` (SAT rules: fraction or decimal, no negatives in some fields),
`two_part` (written (a)/(b) answers), `matching`, `order`, `true_false`. Kids add `tap_count`,
`drag_to_bin`, `number_line`.

## 5. Math engine

- **Rendering:** KaTeX, server-side rendered so pages are fast and indexable. Content is markdown
  with `$…$` inline and `$$…$$` display maths.
- **Input:** plain fields for numbers and fractions with an on-screen keypad on phones; MathLive for
  expressions (exam track).
- **Checking (server is the judge):** `shared/utils/math-check.ts`
  - numbers: parse `1,5`, `1.5`, `3/2`, `-2`, `1 1/2`; compare with tolerance;
  - expressions: parse with mathjs, evaluate both at random points, equal within tolerance;
  - choices and order: exact.
- **Scoring:** each template maps raw marks to a scaled score; results show per-topic accuracy and
  pacing.
- **Adaptive:** a mastery score per skill (simple Elo-style update) chooses daily tasks and drills;
  SAT modules route on module-1 accuracy.
- **Calculator:** check the Desmos API licence for commercial use; fall back to our own basic and
  scientific calculator.

## 6. Tech stack

Same as Mockmee so the team knows it: **Nuxt 4, Nuxt UI v4, Tailwind 4, @nuxtjs/i18n (uz default,
ru, en), Drizzle + PostgreSQL, nuxt-auth-utils sessions, zod**, tests with `node:test` via `tsx`.
KaTeX + mathjs for maths. S3 for figures and videos. Deploy with Docker (Coolify), like Mockmee.

Sign-in: phone number + password first (parents in Uzbekistan use phones), then SMS codes (Eskiz),
Telegram and Google.

## 7. Phases

| Phase | Scope | Done when |
|---|---|---|
| **0 — Foundation** (now) | Plan, scaffold, design system, landing page, onboarding, student home shell with demo data, math rendering and checking with tests | Looks finished at 1920 and on a phone; lint, typecheck and tests pass |
| **1 — Milliy sertifikat MVP** | Auth, DB schema, topic tree, admin question editor, topic practice, full mock with timer and score report, mistakes, analytics, daily plan, XP and streak | A student can sign up, take a mock, see a scaled score and a plan |
| **2 — Kids 1–4** | Diagnostic, path map, number pad, read-aloud, rewards, parent account and dashboard, Telegram weekly report | A parent can add a child and follow progress |
| **3 — Money and teachers** | Click and Payme, plans, promo codes, trial; teacher classes and assignments | First paid customers |
| **4 — More exams** | SAT Math (adaptive, calculator), Prezident maktablari, Al-Xorazmiy; predicted tests; AI tutor; PDF/Word import; olympiad | Each exam has templates and at least 3 mocks |
| **5 — Mobile apps** | Capacitor builds for Android and iOS, push notifications | In the stores |

## 8. Quality bar

- Lighthouse ≥ 90 on mobile for public pages; SSR everywhere public.
- WCAG AA contrast; keyboard and screen reader usable; read-aloud for kids.
- Every API validated with zod; role checks on every route; rate limits on sign-in and AI.
- Children's data: the parent's consent at sign-up, no public profiles, no ads in the kids track.
- Tests for checking, scoring and plan logic; Playwright smoke tests for main flows.
