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

## Deploy (Coolify)

`docker-compose.yml` runs four services: the app (built from `Dockerfile`), PostgreSQL 16,
Redis 7 and MinIO. In Coolify, create a resource from this repository with the **Docker Compose**
build pack. Coolify then:

- gives the app a domain on port 3000 (`SERVICE_URL_APP_3000`);
- generates the database, Redis, MinIO and session passwords (`SERVICE_USER_*`,
  `SERVICE_PASSWORD_*`) and keeps them between deploys.

On every start the app container applies the migrations (`scripts/migrate.ts`, bundled). On the
first start it also seeds the school bank. Later starts skip the seed, and `SEED_ON_START=false`
turns it off. `/api/health` checks the server and the database.

Things to set by hand:

- **Domains**: `NUXT_PUBLIC_SITE_URL` defaults to the generated domain; set it when you use your
  own. MinIO needs no public domain: the bucket stays private and the app serves the files. Add a
  domain on port 9001 if you want the MinIO console.
- **MinIO image**: MinIO no longer publishes community images on Docker Hub. The default is
  `quay.io/minio/minio:latest`; set `MINIO_IMAGE` to the image you use. The service creates the
  `S3_BUCKET` bucket (default `mathmee`) when it starts.

## Uploads and background jobs

**Uploads** (admin → Media, or *Add picture* / *Add recording* in the question editor): PNG, JPEG,
GIF, WebP and SVG pictures up to 10 MB, and MP3, M4A, OGG, WAV, WebM and FLAC recordings up to
40 MB. The type is read from the file's first bytes. Files go to the S3 bucket named by
`S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY` and `S3_SECRET_KEY` (MinIO in the Docker stack; any
S3-compatible service works, `S3_FORCE_PATH_STYLE=false` for virtual-host addressing). Without
them they go to `MEDIA_DIR` (default `.data/media`). Either way the app serves them at
`/media/<key>`, with byte ranges so recordings can be skipped through, and an uploaded SVG cannot
run scripts. A question's picture (`figure`) and recording (`audio`) are shared by every language.

**Jobs** (admin → Jobs) run work too long for one request:

| Job | What it does |
| --- | --- |
| `media.process` | After each upload: pictures get a WebP copy (at most 1600 px) and a 320 px thumbnail; recordings get their length |
| `tests.generate` | Makes up to 50 test variants for an exam format, each as different from the others as the bank allows |
| `questions.import` | Checks and saves up to 5000 questions from a JSON file; bad items are listed and skipped |

With `REDIS_URL` set, jobs go through a BullMQ queue (3 tries with backoff), so several app
containers can share them. Without Redis the app runs them itself. Every job is also a row in the
`jobs` table, which the Jobs page reads. `QUEUE_CONCURRENCY` (default 2) sets how many run at
once per container; `QUEUE_WORKER=false` makes a container add jobs without running them.
Finished jobs are deleted after 30 days.

## Test builder

Admin → Tests → a test: each section of the exam format lists its positions.

- **Fill** a section or **Auto-fill** the whole test from published questions of the section's type
  and subject (maths, critical thinking or English), spread across topics, easier first.
- Choose a question by hand: search, filter by topic and difficulty, and preview it as students see
  it, with its answer.
- Move questions up and down within a section, clear a section, duplicate the test.
- **Preview** shows the whole paper in Uzbek, Russian or English with the key under each question.
- The side card shows time, marks, topics covered and how difficulty is spread.
- **Generate variants** (on the tests list) starts a `tests.generate` job.

## Checks

```bash
npm run lint
npm run typecheck
npm test               # node:test via tsx (answer checking, formula rendering, generators, uploads)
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
