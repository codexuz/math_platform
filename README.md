# Mathmee — math platform

Entrance-exam preparation for Uzbekistan's specialised schools: the Presidential Schools
(screening and main exam), Al-Xorazmiy and Mirzo Ulug‘bek. Grades 4–8, in Uzbek, Russian and
English. The layouts and flows follow the entrance-exam sites students already use (see
[docs/research/ziyoly.md](docs/research/ziyoly.md)); the brand, art and questions are our own.

The product and build plan is in [docs/PLAN.md](docs/PLAN.md).

## Stack

Nuxt 4 · Nuxt UI v4 · Tailwind 4 · @nuxtjs/i18n · KaTeX · mathjs · Drizzle + PostgreSQL (phase 1).
Brand colour: violet `#7C3AED` with a violet gradient for primary actions (see `docs/DESIGN.md`).

## Run

```bash
cp .env.example .env   # set NUXT_SESSION_PASSWORD (32+ characters) and DATABASE_URL
npm install
npm run db:migrate
npm run db:seed        # school templates, topics, 758 questions, 12 tests, 4 game courses and 62 words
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
- **Privacy page**: set `NUXT_PUBLIC_OPERATOR_NAME` and `NUXT_PUBLIC_CONTACT_EMAIL` (see [Privacy policy](#privacy-policy-privacy)).
- **First admin**: set `TELEGRAM_CLIENT_ID`, `TELEGRAM_CLIENT_SECRET` (from @BotFather) and
  `ADMIN_TELEGRAM` (your Telegram id or @username), deploy, then sign in with Telegram: you land on
  `/admin`. See [Signing in](#signing-in-admin--sign-in).
- **MinIO build**: MinIO no longer publishes images (`quay.io/minio/minio` and `minio/minio` on
  Docker Hub both refuse pulls), so `docker/minio/Dockerfile` compiles the server from MinIO's
  official source, pinned to `RELEASE.2025-10-15T17-29-55Z`. The first deploy takes a few minutes
  longer while it compiles (about 2 GB of RAM); later deploys reuse the image. The app creates the
  `S3_BUCKET` bucket (default `mathmee`) on its first upload.

## Uploads and background jobs

**Uploads** (admin → Media, or *Add picture* / *Add recording* in the question editor): PNG, JPEG,
GIF, WebP and SVG pictures up to 10 MB, and MP3, M4A, OGG, WAV, WebM and FLAC recordings up to
40 MB (lesson videos and files: see [Lessons](#lessons-admin--lessons)). The type is read from the
file's first bytes. Files go to the S3 bucket named by
`S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY` and `S3_SECRET_KEY` (MinIO in the Docker stack; any
S3-compatible service works, `S3_FORCE_PATH_STYLE=false` for virtual-host addressing). Without
them they go to `MEDIA_DIR` (default `.data/media`). Either way the app serves them at
`/media/<key>`, with byte ranges so recordings can be skipped through, and an uploaded SVG cannot
run scripts. A question's picture (`figure`) and recording (`audio`) are shared by every language.

**Pictures are compressed before they are saved**: PNG, JPEG, WebP and GIF become WebP (at most
1600 px on the long side, quality 80; animated GIFs stay animated) with a 320 px thumbnail. SVG is
kept as it is. When WebP would be larger than a small original, the original is kept.

**Pasted pictures**: in the question editor, paste or drop a picture into a question's text, an
option or a solution. It is uploaded at once and put in the text as `![](/media/…)`, which
students see as a picture. Options can carry a picture each, shown as picture cards in the test
and in practice. Only pictures from `/media/` and `/img/` are shown, so pasted text cannot load
outside images or run scripts.

**Jobs** (admin → Jobs) run work too long for one request:

| Job | What it does |
| --- | --- |
| `media.process` | After each recording is uploaded: reads its length |
| `tests.generate` | Makes up to 50 test variants for an exam format, each as different from the others as the bank allows |
| `ai.generate` | Drafts questions for a topic with the active AI provider and checks their answers |
| `questions.import` | Checks and saves up to 5000 questions from a JSON file; bad items are listed and skipped |

With `REDIS_URL` set, jobs go through a BullMQ queue (3 tries with backoff), so several app
containers can share them. Without Redis the app runs them itself. Every job is also a row in the
`jobs` table, which the Jobs page reads. `QUEUE_CONCURRENCY` (default 2) sets how many run at
once per container; `QUEUE_WORKER=false` makes a container add jobs without running them.
Finished jobs are deleted after 30 days.

## AI (admin → AI)

- **Providers**: OpenAI (or any service with the same chat API, through its base URL) and Google
  Gemini. Enter an API key, press *Load models* to fetch the provider's own list, pick a model,
  then choose which provider is active. *Test* sends one short request.
- **Keys** are stored encrypted (AES-256-GCM) in the `settings` table, never sent back to the
  browser. The encryption key comes from `SETTINGS_SECRET`, or from `NUXT_SESSION_PASSWORD` when it
  is not set. Changing it makes saved keys unreadable, and they must be entered again.
- **Features**: in the question editor, translate a question into the other languages or write a
  solution; on the Jobs page, generate new questions for a topic (an `ai.generate` job; a second
  pass checks the answers, and the questions are saved as drafts). Students can get *Explain with
  AI* on their results, at most a set number of times a day (off by default).
- **AI tutor ("Mathmee ustoz")**: a chat for students, off by default, with a daily message limit.
  It floats in the corner of every lesson, opens from the *AI ustoz* button in practice, and has its
  own page (*AI ustoz* in the menu). It is told what is on screen: the lesson's text, its video
  moments (it cites them as [3:15], which play the video from there) and its problems;
  or the practice question with its picture. Before the student answers, the model is not given the
  answer and is told to give hints only; after, it gets the answer, the student's answer and the
  solution. Students can send a photo of a problem (shrunk to 1280 px in the browser; photos are
  not stored). Replies stream in (`POST /api/tutor/chat`, one JSON object per line); chats are
  kept per student and place in `tutor_messages`. Closed during a running mock exam.
- **Usage**: every call is saved in `ai_usage` (feature, model, tokens, time, result), and the AI
  page shows the last 30 days by feature and model.

## Statistics (admin → Statistics)

The app counts page views itself, with no outside service. Each browser gets a random id in an
`httpOnly` cookie (`vid`); IP addresses are not stored, bots are skipped, and admin pages are not
counted. Page addresses are grouped (`/app/mocks/12` counts as `/app/mocks/:id`). Events are kept
400 days.

- **Period**: 7, 30 or 90 days, each compared with the period before it.
- **Tiles**: visitors, active students, sign-ups, answers and accuracy, study time, tests finished.
- **Charts**: page views and visitors per day; active students; answers (correct and wrong);
  sign-ups; AI calls; ad views and clicks; story views. Each chart can be shown as a table.
- **Breakdowns**: devices, languages, top pages, practice modes, exams, AI by feature and model,
  ads and stories with their click rates; daily, weekly and monthly active users.
- **Users**: click a row in admin → Users to see that student's totals, last 30 days, recent tests,
  weakest topics and devices.

## Ads (admin → Ads)

Ads work like AdSense: an ad is placed in a *placement*, and each placement says which formats fit.

| Format | Where it fits |
| --- | --- |
| Display | A picture banner |
| Native | Picture, title, text and button, styled like the app's cards |
| Text | Title, text and a link |
| Anchor | A bar at the bottom of the screen on phones, which can be closed |
| Interstitial | Full screen after a mock test, with a skip button after 3 seconds and a frequency cap |

Placements: top of home, home feed, test catalogue, test results, end of practice, anchor and
interstitial. Each one is set to **house ads**, **AdSense** or **off**.

- **House ads**: picture, text, link, placements, exams, start and end dates, weight (how often it
  is picked when several fit) and a view cap. The editor shows a live preview.
- **AdSense**: enter the publisher id (`ca-pub-…`) and an ad unit per placement; anchor and
  interstitial use Auto ads. `/ads.txt` is served from the publisher id.
- **Counting**: a view counts when at least half the ad is on screen for one second (once a minute
  per visitor); clicks go through `/api/ads/click/:id`, then on to the ad's link. The list shows
  views, clicks and click rate.
- Ads say "Reklama" and are never shown inside a running test or on admin pages.

## Stories (admin → Stories)

Instagram-style stories at the top of the student home page.

- **Admin**: a story has a title, a cover, and slides in Uzbek, Russian and English. Each slide has
  a picture, a caption, a background colour, a link with a button label, and a duration
  (3–15 s). Stories can be limited to exams and dates, reordered, and published or hidden. The
  editor shows the story on a phone, with views and clicks per slide.
- **Students**: tap a ring to open; tap right or left to move between slides, hold to pause,
  swipe sideways to turn to the next or previous story (a 3D cube, as on Instagram), swipe down
  to close (arrow keys, Space and Esc on a computer). Seen stories turn grey and move
  to the end; signed-in students' seen slides are saved, others' are kept in the browser.
- Four starter stories (tips, mistakes, contests, daily practice) are added the first time the
  seed runs. Deleting them is final: later seeds do not bring them back.

## Signing in (admin → Sign-in)

There is no sign-up page and no password. On `/login` a student either types a phone number and
the 6-digit code the site's Telegram bot sends, or uses Telegram's own sign-in (below). An
unknown number or Telegram account becomes a new account at that moment, and the student answers
the onboarding questions (who will learn, nickname and grade, course, daily goal) before anything else; an existing one goes
straight to the app. Accounts made before this are already onboarded.

### Phone number + code from the bot

1. Create a bot with @BotFather (`/newbot`) and paste its token in admin → Sign-in → *Phone
   sign-in codes*, or set `TELEGRAM_BOT_TOKEN` (and `TELEGRAM_BOT_USERNAME`) and press
   *Reconnect*. Saving checks the token with Telegram and points the bot's webhook at
   `<site>/api/auth/telegram/bot`, so the site must be public over HTTPS. The token is stored
   encrypted. Press *Reconnect* again if the site's address changes.
2. A number the bot has not seen gets an *Open the Telegram bot* button: the student presses
   Start and shares their number with the bot's button; the bot answers with the code. Only the
   sender's own contact and only +998 numbers are accepted, so Telegram vouches that the number is
   theirs. From then on the bot sends codes to that chat as soon as the number is typed.
3. Codes are 6 digits, kept as a keyed hash, live 5 minutes, allow 5 tries and work once; asking
   again cancels the previous one. Requests are rate-limited per IP and per number.
4. Signing in by phone links the Telegram account that shared the number when it is free. A
   Telegram-only account without a number that signs in by phone keeps its account and gets the
   number. `ADMIN_TELEGRAM` also applies to that Telegram account.
5. On the parents' page a Telegram-only account adds a number the same way (a code from the bot), and
   Telegram can be unlinked only once the account has a number, so nobody is locked out.

**Trying it locally**: point `TELEGRAM_BOT_API_URL` (dev builds only) at a stand-in for
`api.telegram.org` that answers `getMe`, `setWebhook` and `sendMessage`, save any token shaped like
`123456:AA…` (20+ characters after the colon), and post updates to the webhook with the
`X-Telegram-Bot-Api-Secret-Token` header: the first 48 hex characters of
`sha256("webhook:" + token)`.

### Sign in with Telegram

The pages show
Telegram's [login widget](https://core.telegram.org/bots/telegram-login)
(`oauth.telegram.org/js/telegram-login.js`): its blue *Telegram orqali davom etish* button opens a
Telegram popup, which hands the page a signed ID token. Where the widget cannot load, the server's
redirect flow (OpenID Connect with PKCE) is used instead, if the Client Secret is set.

**Setup**

1. In @BotFather's mini app, choose the bot students should see (its name and picture appear on
   Telegram's confirmation screen), then **Login Widget**.
2. Add the addresses shown on admin → Sign-in to **Allowed URLs**: the site
   (`NUXT_PUBLIC_SITE_URL`), the pages that show the button (`/login`, `/app/parents`) and `<site>/api/auth/telegram/callback`.
3. Set `TELEGRAM_CLIENT_ID` in the environment, or save it in admin → Sign-in. Sign-in is on as
   soon as it has a Client ID; the admin can switch it off there. `TELEGRAM_CLIENT_SECRET` (or the
   secret saved there, stored encrypted like the AI keys) is optional and turns on the redirect
   fallback.
4. Don't send `Cross-Origin-Opener-Policy: same-origin` from a proxy in front of the app: it cuts
   the popup off from the page (`same-origin-allow-popups` is fine).

**The first admin**: set `ADMIN_TELEGRAM` to your Telegram id (a number; @userinfobot tells you)
or your @username, then sign in on the login page with *Continue with Telegram*. That account
becomes an admin and lands on `/admin`. List several, comma-separated. It applies at every
Telegram sign-in and when someone links Telegram on the parents' page, so remove an entry to stop
re-promoting that account. Prefer ids: a username can be given up and taken by someone else.

**How it works**

- The Telegram button appears on the login page, and *Link
  Telegram* on the parents' page. It asks for the profile, permission for the bot to write to
  the student and, when the admin switched it on, the phone number.
- **Widget**: the page gets a nonce from `/api/auth/telegram/nonce` (kept in a 10-minute httpOnly
  cookie) and passes it to `Telegram.Login.init`. The ID token the popup returns is posted to
  `/api/auth/telegram/widget`, which checks it against Telegram's published keys (RS256, ES256 or
  EdDSA): issued by `https://oauth.telegram.org` for this bot, unexpired, and carrying this
  browser's nonce, so a token cannot be replayed elsewhere.
- **Redirect fallback**: `/api/auth/telegram` keeps a random state, a PKCE verifier and a nonce in
  a 10-minute cookie, then sends the browser to `oauth.telegram.org/auth`. The callback checks the
  state and trades the code for an ID token with the client secret and the verifier, then checks
  the token the same way.
- The account is found by the token's `sub` (or its Telegram id). If no account has it and the student shared an
  Uzbek number, the account registered with that number is linked; otherwise a new student account
  is made and onboarding follows.
- Errors (cancelled, expired, failed, switched off, already linked to someone else) come back
  as `?tg=…` and are shown on the login or parents' page.

**Trying it locally**: `scripts/dev/telegram-stub.ts` is a stand-in for `oauth.telegram.org` with
a consent page. Run it with `npx tsx scripts/dev/telegram-stub.ts`, start the app with
`TELEGRAM_OAUTH_URL=http://localhost:4455 npm run dev`, and save Client ID `123456789` and Client
Secret `stub-secret` in admin → Sign-in. The real widget only works on a domain listed in
@BotFather; tests stand in for `Telegram.Login` and get tokens from the stub's `POST /widget-token`.
`TELEGRAM_OAUTH_URL` is ignored in production builds.

## Where students study

Onboarding asks those who prepare for a school's exam for the region, the district or city and the
school, as Ziyoly does; they can change them in Profile → Exam settings and admins see them on a user's page. `shared/utils/regions.ts` lists
Uzbekistan's 14 regions (names in Uzbek, Russian and English) and their 206 districts and
district-level cities in Uzbek Latin. The server stores a region code, the district name (only one
that belongs to the region) and the school as typed.

## Mobile app (`mobile/`)

An Expo app for Android and iOS, built with gluestack-ui and NativeWind in the site's theme, with the same mascots.
- **Native screens:** sign-in (a phone code from the Telegram bot, or Telegram), onboarding, the learning path and its games, Practice, Missions, Profile, the parents' page and account deletion.
- **Signed-in web view:** a topic's exercises, video lessons and test open in one, without the sidebar, bottom bar or ads.

The server's side:
- `server/api/app/*`: app tokens, the Telegram hand-off and the web view's one-time codes.
- `app_tokens` and `app_handoffs` tables (migration 0015).
- `requireUser` accepts `Authorization: Bearer`.

**Account deletion** (required by both stores):
- `DELETE /api/me` deletes the account.
- Users can do it in the app's Profile, in the website's Profile → For parents, and on the public page `/account/delete`. Give that page's URL to Google Play.

How to run, build with EAS and prepare for store review: [mobile/README.md](mobile/README.md).

## The student website

The website's student side has the app's four tabs, in the same design and with the same texts:

| Tab | Address | What is there |
|---|---|---|
| Yo‘l | `/app` | The path of levels; `/app/play/<level>` plays one, `/app/play/review?course=<id>` what is due |
| Mashq | `/app/practice` | Review, the words met so far, and on exam courses the exam sections |
| Vazifalar | `/app/quests` | The day's goal, its missions and the week's leaders |
| Profil | `/app/profile` | Totals, switching player, language, sounds, achievements, the parents' page |

- **Exam sections** (`/app/exam`, topics, tests, lessons, contests, mistakes, analytics, AI tutor) are in the sidebar while an exam course is open.
- **Children:** an account plays as itself or as one of up to five children. The session cookie holds which one (`POST /api/family/play`). A child has no ads, no AI tutor and no admin pages.
- **Parents' page** (`/app/parents`): children, phone, Telegram, signing out and deleting the account, behind a sum.
- **Shared with the app:** `shared/look.ts` (the path's sizes and colours), `shared/utils/rounds.ts` (games and checking) and `i18n/locales/game.*.json` (texts, under `g.` on the website).

## Privacy policy (`/privacy`)

A public page in the three languages, linked from the footer, sign-in, the parents' page, account deletion and the app.
- The text is in `app/content/privacy.ts` and describes what the code does. When what is collected or shared changes, change it there in every language, with the date.
- Set `NUXT_PUBLIC_OPERATOR_NAME` and `NUXT_PUBLIC_CONTACT_EMAIL`: they appear under *Contact*, which Google Play and the App Store expect. Until then admins see a reminder on the page.

## The learning path (courses → units → levels)

Everything taught has one shape: a **course** is a row of **units** (`units`), and a unit is a row of
**levels** (`lessons`). A course has a subject: `maths`, `en`, `de`, `zh` or `exam`. A level is one of two kinds:

- **Game**: the admin says what it practises, and the server makes new rounds each time it is played.
  - `maths`: a skill, its numbers, and which games to use.
  - `words`: words from the shared list (`words`, admin → Words). New words are met first.
  - `sentences`: put the words of a sentence in order.
  - `mix`: a checkpoint, with rounds from the unit's other levels.
- **Topic**: a teacher's topic with exercises, video lessons and a timed test (next section).

**Games** (`shared/utils/rounds.ts`, played in the app and on the website): build, catch, sort, place, balance and pairs.
A new language or topic needs content, not a new game.

**Playing**
- No lives and no clock. A missed round comes back once at the end. Stars (1–3) follow the share right at the first try.
- `POST /api/play` stores the rounds, and the server checks the moves, so the app cannot send its own score.
- Each level opens the next. A unit at or below the learner's grade is open from the start. Exam courses are open throughout.
- Finishing a unit readies its chest of coins.
- Words and skills come back for review after growing gaps (`reviews`, the app's Practice tab).

**Families**: up to 5 child profiles under one account (`users.parent_id`), with a nickname and an animal and no phone.
The app names the child with an `X-Profile` header. Children have no AI tutor. Adding profiles, signing out and
deleting the account sit behind a sum only an adult is likely to solve.

The first time the seed runs it adds four starter courses and their words. Deleting or renaming them is
final: later seeds do not bring them back.

Games are played only in the app. The website shows exam courses.

## Topics (admin → Courses)

Video lessons sit next to the tests: the teacher records how to solve the problems of a book, and
students watch, practise and then take a short timed test. Everything is built in one place:
**Courses → units → topics → Mashqlar | Video darslar | Test**.

- **Course** = one subject or book: its subject, titles in three languages, a description, a cover, the schools whose
  students see it, a *Premium* switch and a status. Migration 0009 adds the outlines of three books
  as drafts (*Yosh iqtidor* 1 and 3, *Testlar to‘plami*), so the teacher only has to fill them in.
  Nothing is shown to students until a course and its topics are published.
- **Unit** (*bo‘lim*): a title, an emoji and a grade. Every level belongs to one. Units and levels
  move up and down on the course page, and a level moved past the end of its unit goes into the next.
- **Topic** (*mavzu*) = one level. The topic editor has three tabs:
  - **Mashqlar** (exercises): up to 60 bank questions in the teacher's order, solved one at a time
    in the practice runner with feedback, hints, the AI tutor, XP, the mistakes list and daily
    tasks. Unpublished ones are skipped. Exercises have no videos.
  - **Video darslar**: the video lesson, as steps in any order:
    - **Video**: an upload (MP4/H.264, MOV or WebM, up to 4 GB) or a YouTube / Vimeo link (shown
      through `youtube-nocookie.com` / `player.vimeo.com`). **Markers** say where each problem
      starts (`4:05 · 3-masala`); students jump to them with one tap. In the editor, play the
      uploaded video, pause on a problem and press *Add at current time*.
    - **Text**: notes or a worked example, with formulas and pasted pictures.
    - **File**: a PDF, DOCX, XLSX or PPTX (up to 100 MB) to open or download.
  - **Test**: its own questions and a time limit (1–180 minutes, 15 by default). It runs in the
    mock-test runner against the clock: no AI (the server refuses it), no hints, no videos, and
    the score is shown at the end. A topic with no test questions has no test.

  *New question* on the Mashqlar or Test tab opens the question editor (starting in the bank topic
  most of the topic's questions share); saving it adds the question to that tab and comes back.
  The old Questions, Topics and Lessons menus are gone; the question bank stays reachable at
  `/admin/questions`, and **Mock tests** keep their own menu.
- Students find courses under **Darslar**. A course page has three tabs, each listing the topics
  under their units:
  **Mashqlar** (a row starts or continues the topic's exercises), **Video darslar** (a topic
  unfolds into its videos; a video opens the topic's video lesson at that video) and **Testlar**
  (the topics with a test, their size, time limit and last result). The tab is kept in `?tab=`.
  An uploaded video remembers where each student stopped.
- **Only exercises count**: a topic is done once its exercises are finished. Watching a video or
  taking the test marks nothing done; topics without exercises are left out of progress.
- **Premium**: everything is free for now. A course or topic marked *Premium* shows a lock; its
  video steps are not sent and its exercises and test cannot be started. There is no payment yet.
- Lesson videos and files are only served to signed-in users (`Cache-Control: private`).
  They are streamed straight to storage (`PUT /api/admin/media/stream`), so the app never holds a
  whole video in memory. If a reverse proxy sits in front of the app, let it accept request bodies
  of up to 4 GB and keep slow uploads open (nginx: `client_max_body_size 4g;`,
  `proxy_request_buffering off;`, `proxy_read_timeout 3600s;`). Coolify's default Traefik
  needs no change.
- Publishing a book's pages, problems or answers needs the rights to that book. The books are not
  stored in this repository.

## Question reports

In practice, the feedback banner has a flag. A student can report a question as having a
wrong answer, being unclear, having a typo, or a missing picture, with an optional note. There is
one report per student per question; reporting again replaces it.

Admins see open reports in admin → Questions with the **Reported** filter. Each row shows its
count. The question editor lists the reports and has a **Mark resolved** button.

## Daily tasks and achievements

Admins set both in admin → Rewards; nothing about them is built into the code. Migration 0008
starts with the six tasks and six achievements the app used to have, so students see no change
until an admin edits them.

- **Daily tasks**: what a task counts (XP, right answers, finished sessions, sessions at 90%+,
  right answers in a row, minutes), the target, the coins, an icon and a title in each language
  (`{n}` is replaced by the target).
  - Tasks marked *Every day* are always in the list. The rest rotate, picked per student and day,
    up to *Tasks a day* (3 unless set).
  - Coins are taken once per task and day. Turning a task off hides it straight away.
- **Achievements**: what one counts (best streak, total XP, sessions with no mistakes, topics
  practised, mock exams, contests), the steps (one per level, rising), a name, a hint for the
  next level (`{n}` is the next step), an icon and a colour. They show on the student's profile;
  changing the steps moves students' levels at once.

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
npm test               # node:test via tsx (answer checking, formulas, generators, uploads, AI, AI tutor, tracking, ads, stories, Telegram sign-in, regions)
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
  - The leaderboard and the top-bar rank count everyone who earned XP in the period, admins
    included, so an admin who plays sees the same rank as on the contest tables.

## Earlier phase 0 notes

- Landing page: hero with an app preview, exams, parents and students, how it works, a live
  "try it" question checked by the server, features, parent report, teachers, FAQ.
- Student app: the path and its games, the exam plan (countdown, score vs target, stats,
  today's plan, topics, next mock), a Duolingo-style practice session, and phone tab bar.
- Maths core: `shared/utils/math-check.ts` (numbers as students write them, expression
  equivalence, choices, order, two-part answers) and `shared/utils/math-text.ts` (KaTeX).
