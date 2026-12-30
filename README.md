# Bötaloğim — learning app for children

Maths, languages and other school subjects for school students, in short exercises: a website and a phone app
in Uzbek, Russian and English, with a course builder for teachers. The brand, art and questions are our own.

The product and build plan is in [docs/PLAN.md](docs/PLAN.md).

## Stack

Nuxt 4 · Nuxt UI v4 · Tailwind 4 · @nuxtjs/i18n · KaTeX · mathjs · Drizzle + PostgreSQL (phase 1).
Brand colour: violet `#7C3AED` with a violet gradient for primary actions (see `docs/DESIGN.md`).

## Run

```bash
cp .env.example .env   # set NUXT_SESSION_PASSWORD (32+ characters) and DATABASE_URL
npm install
npm run db:migrate
npm run dev            # http://localhost:3000
```

A new database is empty: sign in as an admin (see [The first admin](#signing-in-admin--sign-in)) and make or
import the first course in admin → Courses.

### Ready-made courses

`courses/` holds seventeen files for admin → Courses → Import, in Uzbek, Russian and English. An import makes a new
draft course; publish it, then show its mock tests one by one in the Mock tests tab. The four maths courses are
marked with their school grade.

| File | What is in it |
| --- | --- |
| `prezident-maktabi-matematika.json` | Presidential school prep, grades 4–9: 75 lessons, 20 unit tests, 12 mock tests (four for each pair of grades). Every lesson is open from the start |
| `prezident-maktabi-ingliz-tili.json` | Presidential school prep, the English part of the exam to grade 5: 39 lessons (10 units of grammar and words, 3 of reading), 13 unit tests, 5 mock tests. Every lesson is open from the start |
| `matematika-1-sinf.json` | Maths, grade 1: 32 lessons with rules, games and 460 questions, 8 unit tests, 4 mock tests |
| `matematika-2-sinf.json` | Maths, grade 2: 32 lessons with rules, games and 460 questions, 8 unit tests, 4 mock tests |
| `matematika-3-sinf.json` | Maths, grade 3: 32 lessons with rules, games and 480 questions, 8 unit tests, 4 mock tests |
| `matematika-4-sinf.json` | Maths, grade 4: 32 lessons with rules, games and 480 questions, 8 unit tests, 4 mock tests |
| `english-kids-1.json` | English for kids 1 (Pre-Starter): 13 units, 148 picture words, 26 letters, 3 mock tests |
| `english-kids-2.json` | English for kids 2 (Starter): 12 units, 60 lessons, 144 words, 12 unit tests, 3 mock tests |
| `english-kids-3.json` | English for kids 3 (A1): 12 units, 60 lessons, 145 words, 12 unit tests, 3 mock tests |
| `english-kids-4.json` | English for kids 4 (A2): 12 units, 60 lessons, 144 words, 12 unit tests, 3 mock tests |
| `english-beginner.json` | English for beginners, for teenagers and adults: 12 units, 60 lessons, 144 words, 12 unit tests, 3 mock tests |
| `english-a2.json` | English A2, easy rules: 10 units, 20 grammar rules with a memory picture in words, 100 words with a memory hint, 10 unit tests, 2 mock tests |
| `english-b1.json` | English B1, easy rules: 10 units, 20 grammar rules with a memory picture in words, 100 words with a memory hint, 10 unit tests, 2 mock tests |
| `english-b1-plus.json` | English B1+, easy rules: 10 units, 20 grammar rules with a memory picture in words, 100 words with a memory hint, 10 unit tests, 2 mock tests |
| `russian-kids-1.json` | Russian for kids 1: 12 units, 147 picture words, 33 letters, 3 mock tests |
| `russian-speaking-a1.json` | Spoken Russian A1 for people who speak Uzbek: 8 weeks, 128 words, 64 ready phrases, 16 dialogues, 8 speaking days, 8 weekly tests, 2 mock tests |
| `russian-speaking-a2.json` | Spoken Russian A2, to follow A1: 8 weeks, 124 words, 64 ready phrases, 16 dialogues, 8 speaking days, 8 weekly tests, 2 mock tests |

The questions are our own, made by `scripts/courses`. After a change there, run
`npx tsx scripts/courses/build.ts` and `npx tsx scripts/courses/check.ts`, which checks the import rules, the
formulas and every sum in the solutions.

The language courses come from `scripts/courses/kids`: `words.ts` is one picture dictionary for both, `english.ts` and
`russian.ts` are the outlines. Every unit is two word lessons, a talk, letters, a review and a test. Build and check them
with `npx tsx scripts/courses/kids/build.ts` and `npx tsx scripts/courses/kids/check.ts`, which also plays every game.

The four English courses after Kids 1 come from `scripts/courses/english`: each file is an outline in plain lines
(`plan.ts` explains the marks), and a unit is two word lessons, grammar, a talk, a story, a review and a test. Build and
check them with `npx tsx scripts/courses/english/build.ts` and `npx tsx scripts/courses/english/check.ts`.

The A2, B1 and B1+ courses come from `scripts/courses/rules`, where grammar leads: every rule is a memory picture in words,
three or four short steps, examples, common mistakes and practice, and every word has a hint that ties it to something
known. Their words have no pictures. Build and check them with `npx tsx scripts/courses/rules/build.ts` and
`npx tsx scripts/courses/rules/check.ts`.

The spoken Russian courses come from `scripts/courses/speak` and explain in Uzbek only; titles and tasks are in three
languages. A unit is a week that ends with a speaking day: a sample, questions to answer aloud and a time to keep talking,
from 20 seconds in the first week to 2½ minutes in the last. The app does not hear the learner, who records and checks
themselves. A capital vowel inside a word (менЯ) shows the stress, as Onest sets an accent beside its letter. Build and
check them with `npx tsx scripts/courses/speak/build.ts` and `npx tsx scripts/courses/speak/check.ts`.

The English exam course comes from `scripts/courses/exam-english`, also an outline in plain lines (`plan.ts` explains the
marks). Its kinds of tasks follow the sample the schools agency published in 2020–2021; the 20 + 20 split of a mock test and its
60 minutes are our own choice, as the agency only says 40 questions on grammar and reading. Build and check it with
`npx tsx scripts/courses/exam-english/build.ts` and `npx tsx scripts/courses/exam-english/check.ts`; `--read` prints every
question with its answers.

The pictures are part of the site, in `public/img/words`: generated with kie.ai, and drawn as SVG by `pictures.ts` for
numbers and colours. Deploy the site before importing. A word that is in the shared list already keeps what it has and only
takes a picture, an example or a hint it lacks. Recordings are made after the import; Russian needs a Speechify or OpenAI key.


## Deploy (Coolify)

`docker-compose.yml` runs four services: the app (built from `Dockerfile`), PostgreSQL 16,
Redis 7 and MinIO. In Coolify, create a resource from this repository with the **Docker Compose**
build pack. Coolify then:

- gives the app a domain on port 3000 (`SERVICE_URL_APP_3000`);
- generates the database, Redis, MinIO and session passwords (`SERVICE_USER_*`,
  `SERVICE_PASSWORD_*`) and keeps them between deploys.

On every start the app container applies the migrations (`scripts/migrate.ts`, bundled).
`/api/health` checks the server and the database.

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
| `ai.course` | Writes the lessons and tests of a course (see the course builder) |
| `speech.record` | Records words and sentences that have no sound yet (see [Voices](#voices)) |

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
  solution; in the course builder, plan courses and write lessons, exercises and questions (a second
  pass checks the answers). Students can get *Explain with
  AI* on their results, at most a set number of times a day (off by default).
- **AI tutor ("Böta ustoz")**: a chat for students, off by default, with a daily message limit.
  It floats in the corner of every lesson, opens from the *AI ustoz* button in practice, and has its
  own page (*AI ustoz* in the menu). It is told what is on screen: the lesson's text, its video
  moments (it cites them as [3:15], which play the video from there) and its problems;
  or the practice question with its picture. Before the student answers, the model is not given the
  answer and is told to give hints only; after, it gets the answer, the student's answer and the
  solution. Students can send a photo of a problem (shrunk to 1280 px in the browser; photos are
  not stored). Replies stream in (`POST /api/tutor/chat`, one JSON object per line); chats are
  kept per student and place in `tutor_messages`. Closed during a test.
- **Usage**: every call is saved in `ai_usage` (feature, model, tokens, time, result), and the AI
  page shows the last 30 days by feature and model.

### Voices

Words and sentences of language courses play recordings, never the device's own voice, which often
says foreign words wrong. Without a recording there is no listen button.

| Service | Reads | Key |
| --- | --- | --- |
| [EasyVoice](https://easyvoice.ae/api-docs) | English, Arabic and Indonesian on the free plan (5,000 characters a day, 20 requests a minute); seven more languages on the paid one | admin → AI → Voices |
| [Speechify](https://docs.speechify.ai) | 48 languages with native voices, German, Chinese and Russian among them | admin → AI → Voices |
| OpenAI (`gpt-audio-1.5`) | Any language; what it said is compared with the text, and a wrong reading is made again | the OpenAI key of the providers above |

- Each language uses the first of these that is set up and speaks it, unless a voice is chosen for it.
  *Hear* tries a voice, *Record again* changes what another voice recorded.
- `speech.record` runs when words or lessons are saved and every four hours. It keeps to the services'
  limits, and what a daily limit stops is recorded later. Each text is recorded once.
- Recordings are trimmed and brought to one loudness, stored with the uploads, listed in `speech` and
  served at `/speech/<file>`. Ones no longer used are deleted within two days.
- One word can be read again with another voice, or replaced with a teacher's own recording, in its
  window in the lesson. An uploaded recording is never replaced by itself.
- The services get the word or sentence only, nothing about learners. Automatic voices do misread
  some words: have somebody who speaks the language listen before a course is published.

## Statistics (admin → Statistics)

The app counts page views itself, with no outside service. Each browser gets a random id in an
`httpOnly` cookie (`vid`); IP addresses are not stored, bots are skipped, and admin pages are not
counted. Page addresses are grouped (`/app/lesson/12` counts as `/app/lesson/:id`). Events are kept
400 days.

- **Period**: 7, 30 or 90 days, each compared with the period before it.
- **Tiles**: visitors, active students, sign-ups, answers and accuracy, study time, tests finished.
- **Charts**: page views and visitors per day; active students; answers (correct and wrong);
  sign-ups; AI calls; ad views and clicks; story views. Each chart can be shown as a table.
- **Breakdowns**: devices, languages, top pages, practice modes, AI by feature and model,
  ads and stories with their click rates; daily, weekly and monthly active users.
- **Users**: click a row in admin → Users to see that student's totals, last 30 days, recent tests
  and devices.

## News and ads (admin → News and ads)

Announcements and course news come up over the screen, on the site and in the phone app. Ads work like
AdSense: each *placement* says which formats fit.

| Kind | Label | When it runs |
| --- | --- | --- |
| News | Yangilik / Новость / News | Always, unless its placement is off |
| Ad | Reklama / Реклама / Ad | Only while *Show ads* is on and the placement is set to house ads |

| Format | Where it fits |
| --- | --- |
| Bottom sheet | Over the home screen, or after a test |
| Full page | The same places, with a large picture |
| Display | A picture banner |
| Native | Picture, title, text and button, styled like the app's cards |
| Text | Title, text and a link |
| Anchor | A bar at the bottom of the results page, which can be closed |

Placements: home, after a test, results, end of practice and anchor. Each one is set to **house ads**,
**AdSense** or **off**.

- **Sheet and full page**:
  - A ring counts down the seconds (0 to 15, 5 at first). Only then does the cross close it. The button works from the start.
  - *Repeat*: once, once a day, or every time.
  - A learner gets at most one in 10 minutes (a setting), counted over the site and the app together. News goes before ads. Signed-out visitors get none.
  - Uzbek, Russian and English texts. What is not translated shows in Uzbek.
  - The button leads to a course, a page of the app or an `https` address. In the phone app, courses and pages open as native screens. With no link the button says "Tushunarli".
- **House ads**: picture, text, link, placements, start and end dates, weight (how often it
  is picked when several fit) and a view cap. The editor shows a live preview.
- **AdSense** (site only): enter the publisher id (`ca-pub-…`) and an ad unit per placement; anchor and
  after a test use Auto ads. `/ads.txt` is served from the publisher id.
- **Counting**: a view counts when at least half the ad is on screen for one second (once a minute
  per visitor), a sheet or a full page when it opens; clicks go through `/api/ads/click/:id`, then on to the
  link. The list shows views, clicks and click rate.
- Nothing is shown inside a running test, an exercise or a game, or on admin pages.
- The rules are in `shared/utils/ads.ts`, and which links the app opens itself in `shared/utils/links.ts`.

## Stories (admin → Stories)

Instagram-style stories above the path on the home screen, on the site and in the phone app. The row scrolls
with the path: a learner further on in the course finds it by scrolling up to the top.

- **Admin**: a story has a title, a cover, and slides in Uzbek, Russian and English. Each slide has
  a picture, a caption, a background colour, a link with a button label, and a duration
  (3–15 s). Stories can be limited to dates, reordered, and published or hidden. The
  editor shows the story on a phone, with views and clicks per slide.
- **Students**: tap a ring to open; tap right or left to move between slides, hold to pause,
  swipe sideways to turn to the next or previous story (a 3D cube, as on Instagram), swipe down
  to close (arrow keys, Space and Esc on a computer). Seen stories turn grey and move
  to the end; signed-in students' seen slides are saved, others' are kept in the browser.

## Signing in (admin → Sign-in)

*Sign up* buttons lead to `/welcome`: three short pages that show what Bötaloğim is, each with a small exercise
to try, then the login. On wide screens both are side by side. The app shows the pages once, when it is
first opened. Their texts are under `g.welcome` in `i18n/locales/game.*.json`.

There is no separate sign-up form and no password. On `/login` a student types a phone number and
the 6-digit code the site's Telegram bot sends, or uses Telegram's own sign-in or Google (below); the iPhone app has only Sign in with Apple. An
unknown number, Telegram or Google account becomes a new account at that moment, and the student answers
the onboarding questions, one a page, before anything else (nickname and animal, gender, date of birth,
region, district, school, grade, course). They are listed in `shared/utils/about.ts`, all are required,
and can be changed in the profile; an existing one goes
straight to the app. Accounts made before this are already onboarded.

### Phone number + code from the bot

1. Create a bot with @BotFather (`/newbot`) and paste its token in admin → Sign-in → *Phone
   sign-in codes*, or set `TELEGRAM_BOT_TOKEN` (and `TELEGRAM_BOT_USERNAME`) and press
   *Reconnect*. Saving checks the token with Telegram and points the bot's webhook at
   `<site>/api/auth/telegram/bot`, so the site must be public over HTTPS. The token is stored
   encrypted. Press *Reconnect* again if the site's address changes.
2. A number the bot has not seen gets an *Open the Telegram bot* button: the student presses
   Start and shares their number with the bot's button; the bot answers with the code and a button that copies it. Only the
   sender's own contact and only +998 numbers are accepted, so Telegram vouches that the number is
   theirs. From then on the bot sends codes to that chat as soon as the number is typed.
3. Codes are 6 digits, kept as a keyed hash, live 5 minutes, allow 5 tries and work once; asking
   again cancels the previous one. A number takes 20 wrong guesses a day over all its codes. After
   that the site sends its owner to the bot: sharing the number there again gives a code and starts
   the count over. Requests are also limited per IP and per number.
   The IP comes from the proxy in front of the app. Set `TRUSTED_PROXIES` to how many there are: 1
   is the default (Coolify's Traefik), 0 is for an app that is reached directly.
4. Signing in by phone links the Telegram account that shared the number when it is free. A
   Telegram-only account without a number that signs in by phone keeps its account and gets the
   number. `ADMIN_TELEGRAM` also applies to that Telegram account.
5. On the profile page a Telegram-only account adds a number the same way (a code from the bot), and
   Telegram can be unlinked only while the account has a number or Google, so nobody is locked out.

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
   (`NUXT_PUBLIC_SITE_URL`), the pages that show the button (`/login`, `/app/profile`) and `<site>/api/auth/telegram/callback`.
3. Set `TELEGRAM_CLIENT_ID` in the environment, or save it in admin → Sign-in. Sign-in is on as
   soon as it has a Client ID; the admin can switch it off there. `TELEGRAM_CLIENT_SECRET` (or the
   secret saved there, stored encrypted like the AI keys) is optional and turns on the redirect
   fallback.
4. Don't send `Cross-Origin-Opener-Policy: same-origin` from a proxy in front of the app: it cuts
   the popup off from the page (`same-origin-allow-popups` is fine).

**The first admin**: set `ADMIN_TELEGRAM` to your Telegram id (a number; @userinfobot tells you)
or your @username, then sign in on the login page with *Continue with Telegram*. That account
becomes an admin and lands on `/admin`. List several, comma-separated. It applies at every
Telegram sign-in and when someone links Telegram in their profile, so remove an entry to stop
re-promoting that account. Prefer ids: a username can be given up and taken by someone else.

**How it works**

- The Telegram button appears on the login page, and *Link
  Telegram* in the profile. It asks for the profile, permission for the bot to write to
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
  as `?tg=…` and are shown on the login or profile page.

**Trying it locally**: `scripts/dev/telegram-stub.ts` is a stand-in for `oauth.telegram.org` with
a consent page. Run it with `npx tsx scripts/dev/telegram-stub.ts`, start the app with
`TELEGRAM_OAUTH_URL=http://localhost:4455 npm run dev`, and save Client ID `123456789` and Client
Secret `stub-secret` in admin → Sign-in. The real widget only works on a domain listed in
@BotFather; tests stand in for `Telegram.Login` and get tokens from the stub's `POST /widget-token`.
`TELEGRAM_OAUTH_URL` is ignored in production builds.

### Sign in with Google

*Continue with Google* on the login page and in the app, and *Link Google* in the profile on the
website. It is off until it has a Client ID and a Client secret.

**Setup**

1. In [Google Cloud Console](https://console.cloud.google.com/auth/clients), set up the consent
   screen (Branding: the app's name, a support e-mail, the site's address and `<site>/privacy`), then
   create a client of the type **Web application**. The phone app uses the same one, because it signs in
   through the site; it needs no Android or iOS client.
2. Add `<site>/api/auth/google/callback` to its **Authorized redirect URIs**. Admin → Sign-in shows
   the exact address (from `NUXT_PUBLIC_SITE_URL`). Google takes only HTTPS there, or `localhost`.
3. Paste the Client ID and Client secret in admin → Sign-in → Google (the secret is stored
   encrypted), or set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
4. Under Audience, press **Publish app**. While it is in testing, only the listed test users can
   sign in. The site asks only for the name and e-mail address (`openid email profile`).

**How it works**

- `/api/auth/google` keeps a random state, a PKCE verifier and a nonce in a 10-minute httpOnly cookie
  and sends the browser to Google. The callback checks the state, trades the code for an ID token and
  checks that Google signed it for this client and this sign-in. No Google script runs on the pages.
- The account is found by the token's `sub`. An unknown one becomes a new student account, and
  onboarding follows. Accounts are never joined by e-mail address: a student who already signs in by phone or
  Telegram opens the profile and links Google there, otherwise they get a second account.
- Google can be unlinked only while the account has a number or Telegram.
- The app opens `/api/app/google` in the phone's browser and gets a one-time code back, as with Telegram.
- Errors come back as `?google=…` and are shown on the login or profile page.
- `ADMIN_TELEGRAM` has no counterpart here: make someone an admin in admin → Users.

**Trying it locally**: `scripts/dev/google-stub.ts` is a stand-in for Google; the commands are at its
top. `GOOGLE_OAUTH_URL` is ignored in production builds.

### Sign in with Apple (iPhone app)

On iPhones and iPads the app shows only Apple's button (`mobile/src/lib/ways.ts` decides). Android and the
website do not have it.

- Signing in needs nothing set up on the server. The phone's own sheet gives the app an identity
  token; `POST /api/auth/apple` checks that Apple signed it for `uz.botalogim.app` and answers with an app
  token. The app asks Apple for no name or e-mail.
- **The build**: `ios.usesAppleSignIn` and the `expo-apple-authentication` plugin are in `mobile/app.json`,
  so a new build is needed; EAS turns the capability on for the app's id.
- **Deleting an account** should also end the app's access to the Apple account. For that, add a *Sign in with
  Apple* key in admin → Sign-in → Apple (Team ID, Key ID and the text of the .p8 file, stored encrypted), or set
  `APPLE_TEAM_ID`, `APPLE_KEY_ID` and `APPLE_PRIVATE_KEY`. It works for sign-ins made after the key is added.
- **Accounts are separate**: an Apple account and a phone, Telegram or Google account are not joined by
  themselves. Someone already signed in on an iPhone with an older build can link Apple in the profile.

**Trying it locally**: `scripts/dev/apple-stub.ts` is a stand-in for Apple's server; the commands are at
its top. `APPLE_ID_URL` is ignored in production builds.

## Mobile app (`mobile/`)

An Expo app for Android and iOS, built with gluestack-ui and NativeWind in the site's theme, with the same mascots.
- **Native screens:** the welcome pages, sign-in (a phone code from the Telegram bot, Telegram or Google; on iPhones only Apple), onboarding, the learning path and its exercises, Tests, Missions and the games, Profile and account deletion.
- **Native screens only:** lectures, the question player, tests, results and the AI tutor included. YouTube and Vimeo videos and pages of other sites open in the phone's browser.

The server's side:
- `server/api/app/*`: app tokens, the Telegram and Google hand-off and one-time codes for older builds that still open website pages.
- `app_tokens` and `app_handoffs` tables (migration 0015).
- `requireUser` accepts `Authorization: Bearer`.

**Account deletion** (required by both stores):
- `DELETE /api/me` deletes the account.
- Users can do it from the Profile page of the app and the website (a word has to be typed first), and on the public page `/account/delete`. Give that page's URL to Google Play.

How to run, build with EAS and prepare for store review: [mobile/README.md](mobile/README.md).

## The student website

The website's student side has the app's five tabs, in the same design and with the same texts:

| Tab | Address | What is there |
|---|---|---|
| Yo‘l | `/app` | The path of the course, from its first unit to its last; `/app/play/<step>` plays one, `/app/play/review?course=<id>` what is due |
| Testlar | `/app/tests` | The [mock tests](#mock-tests) of the course, each with the units it covers; `/app/mocks/<id>` is one of them |
| Reyting | `/app/ranking` | This week's or all time's ranking: a violet podium for the first three, the list, and the learner's own place |
| Vazifalar | `/app/quests` | The streak, the day's missions, and the [games](#games) of the course: `/app/games/<game>`, `/app/games/tug` |
| Profil | `/app/profile` | Totals, language, sounds, achievements, then the account: phone, Telegram, signing out, deleting it |

- **One account per student.** There are no parent accounts or child profiles. Migration 0024 turned old ones into student accounts: a parent's sign-in went to their child with the most progress, and other profiles were kept without a sign-in.
- **Shared with the app:** `shared/look.ts` (the path's sizes and colours), `shared/utils/rounds.ts` (exercise rounds and checking) and `i18n/locales/game.*.json` (texts, under `g.` on the website).

## Privacy policy (`/privacy`)

A public page in the three languages, linked from the footer, sign-in, the profile, account deletion and the app.
- The text is in `app/content/privacy.ts` and describes what the code does. When what is collected or shared changes, change it there in every language, with the date.
- Set `NUXT_PUBLIC_OPERATOR_NAME` and `NUXT_PUBLIC_CONTACT_EMAIL`: they appear under *Contact*, which Google Play and the App Store expect. Until then admins see a reminder on the page.

## Who it is for (`shared/utils/audience.ts`)

- `MAX_GRADE` (11): the last grade of a school, and so the highest a learner can type. Someone whose grade is not in a course yet starts at the highest one below it.

The website and the app both read this file; the app needs a new build after a change.

## The learning path (courses → units → steps)

A **course** has a subject: a language's code (about 50 in `shared/utils/languages.ts`; a new one is one
line there, and its country's flag in `shared/flags.ts` if it is not there yet), `maths`, or `general` for any other school subject, which goes by its own name and
picture. It is one path: a row of **units** (`units`), numbered from start to end, and a unit is a row of
**steps** (`lessons`), closed by a chest. A step's `kind` is `lesson`, `review` or `test`.
There are no levels: A1 and A2, or grade 1 and grade 2, are courses of their own. A course can say which school
grade it is for (`courses.grade`); learners of that grade are offered it first (`gradeFirst`).
All of it is made in the [course builder](#course-builder-admin--courses).

A practice exercise says what it practises, and the server makes new rounds each time:

- `maths`: a skill, its numbers, and which kinds of rounds to use.
- `words`: words from the shared list (`words`). New words are met first.
- `sentences`: put a sentence's words in order, fill a gap in it, write it down from its recording.
- `match`: pairs that belong together, such as a term and its meaning. For any subject.
- `groups`: things to tell apart by two or three groups. For any subject.
- `set`: several of these, one after another. A review mixes the practice of its unit's lessons.

**Kinds of rounds** (`shared/utils/rounds.ts`, the same in the app and on the website): choose, true or false, match,
listen, mark all, classify, fill the gap, put in order and write. An exercise goes from recognising to
producing: choosing first, writing last. Wrong choices are the mistakes learners really make (a neighbour in
the table, a forgotten carry), and every answer is followed by the full right statement.
A new language or topic needs content, not a new kind.

- In the code and the database the stored spec keeps its first name, `game`.
- A word or sentence without a recording is never asked by ear: the round shows its written question instead (`quiet`).
- Written answers ignore capitals, punctuation and the kind of apostrophe; numbers compare by value.
- Kinds stored under the names of the earlier games (build, catch, place, balance) are read as the new ones.

**Playing**
- No lives and no clock. A missed round comes back once at the end. Stars (1–3) follow the share right at the first try.
- `POST /api/play` stores the rounds, and the server checks the moves, so the app cannot send its own score.
- Each step opens the next. A course may let learners open any lesson.
- The path opens where the learner is: at the first open step from the last one they began, else at the start (`nextStep` in `shared/utils/path.ts`).
- Finishing a unit readies its chest of coins.
- Words and skills come back for review after growing gaps (`reviews`). A button on the path says how many are due.

## Course builder (admin → Courses)

**Course → units → lessons, reviews and tests → chest**

- **Courses** (`/admin/courses`) shows every course as a card. *New course* asks for a name and
  what it teaches (a language, maths or another subject), and a school grade if it is for one. *Import* adds one from a file. The ⋯ menu
  moves, copies, backs up and deletes a course.
- **A course** (`/admin/courses/:id`) is one column in the order learners walk it. Units are cards,
  their lessons are rows, the chest is the last row. ↑ ↓ change the order, ⋯ does the rest (rename,
  show or hide, copy, move to another unit, delete). Adding asks only for a name.
  - **Chest**: its coins; it opens after the last step of the unit.
  - *Publish* says what learners will see and what stays hidden, and can show all lessons that are ready.
  - *Results* shows each learner against each lesson, how many finished each one, the questions
    missed most, and how well learners do at each skill (reading, listening, writing, grammar, words…).
  - *Copy course* makes a draft with a new name.
  - *Translate with AI* fills in the Russian and English that are missing, in the background
    (`ai.translate` job). It never replaces a translation, and never fills in the language a course
    teaches: that would give answers away.
  - *Import vocabulary* and *Export vocabulary* (language courses) move all its words at once, as
    Excel, CSV, text or JSON. Each row names its lesson. The import shows what is new, changed and
    left out before anything is saved.
  - *Save a backup* downloads the whole course as a file (uploads are named in it, not contained); *Import* adds it to another site.
    Files saved while courses had levels still import: the levels are joined into one course (`joinLevels`).
- **A lesson** (`/admin/lessons/:id`) is one list of blocks and exercises. ↑ ↓ order it.
  Learners go through the blocks first, then the words, then the exercises:
  - *Blocks*: text (formulas, pictures), picture, video (an upload up to 4 GB, or a YouTube / Vimeo
    link, with markers for each problem), recording with its text, words as cards with picture and
    sound, files, and a page shown from another site;
  - *Exercises*: a quiz, a reading text or a recording with questions, or practice (words, sentences,
    number skills, pairs, groups). Each has its own rules: pass mark, tries, time limit, how many
    questions to pick, mixing, when answers show, and who marks written answers (a teacher, a
    teacher with a suggestion from AI, or AI).
- **Questions** belong to one exercise or one test; there is no shared bank. A teacher writes them or
  AI does. Each counts for its *points* (1 unless set). Deleting an exercise deletes its questions.
- **Review** repeats the practice and quiz questions of its unit, picked anew each time. Written
  answers are left out, as nobody marks a review.
- **Test** has its own questions and a time limit (1–180 minutes). No AI tutor, no hints, and the
  answers are shown once it is finished.

### Mock tests

A mock test is a timed test of a course, apart from the lessons on its path.

- **Admin**: the *Mock tests* view of a course. Rows are ordered, copied, hidden and deleted as lessons are. A test (`/admin/mocks/:id`) has a name, what it
  covers, a time limit (1–240 minutes) and up to 100 questions, written by a teacher or with AI over the
  whole course. *Preview* plays it; *Results* shows each learner's best try and the questions missed most.
- **Learners** find them on the Testlar tab of the website and the app. They run and show their results on
  the same screens as other tests. A try goes on if the learner leaves, and so does its clock.
- **Kept apart**: `mock_tests`, `mock_questions`, `mock_attempts` and `mock_answers` share nothing
  with the lessons' tables. The API is under `/api/mocks`, `/api/mock-attempts` and `/api/admin/mocks`.
- No written work, because the score shows at once. No AI help and no reporting of questions.
- XP: 50 for the first finished try at each test, and 1 for each right answer in any try. Tests also
  count for the achievements about tests.
- Copying a course, its backup file and *Translate with AI* take the mock tests along.

### Games

Short rounds on the Vazifalar tab of the website and the app, made from the course the learner has open.
The rules are in `shared/utils/arcade.ts`, used by the server, the website and the app.

| Game | What it is | Courses |
|---|---|---|
| Tug of war (`tug`) | Two learners, the same questions, 60 seconds: the rope goes to whoever has more right | all |
| Sprint (`sprint`) | Sums on a keypad, 60 seconds | maths |
| Steps (`steps`) | The steps of a sum, put in order, 90 seconds | maths |
| True or false (`swipe`) | A card to swipe right or left, 60 seconds; a run of right answers is worth more | all |
| Sentence builder (`order`) | Words into a sentence, 90 seconds | courses with sentences |
| Word rain (`rain`) | The answer before the word lands; three lives, faster and faster | words |
| Quick answer (`speed`) | The meaning of a word, 60 seconds | words |

- **What they ask:** the words and sentences of the part of the course the learner is in, or sums that suit its grade. A game is
  shown only when the course has enough for it: at least four words, for example.
- **The server keeps the round.** `POST /api/games` makes and stores the questions, and `POST /api/games/:id`
  takes the moves and scores them again, once. The screens show right and wrong at once by the same rules.
- **XP:** 1 for each right answer, up to 30 a round, for the first 10 paid rounds of a day. After that,
  games still keep the best score and the streak.
- **Tug of war** (`/api/games/tug`): any learner of the course, a friend with a four-digit code, or the bot,
  which also steps in when nobody comes. The match is a row in `tug_matches`; both sides ask for it once a
  second and send their answers, so it needs no socket and survives a reload. Rivals see a nickname and an
  animal, and cannot write to each other.
- The pictures and sounds come from the erp-lms student app (`public/img/games`, `public/sounds`, and the
  same in `mobile/assets`). The pictures are Microsoft's Fluent emoji, MIT licence, kept beside them.

A new lesson is hidden until *Show to learners*. One with nothing in it says what is missing and
cannot be shown. Every text has its own
UZ / RU / EN switch. Blocks, windows and settings are saved with their own *Save* button.
*Preview* plays the saved lesson on a phone, in any of the three languages; nothing is counted.

Words are found, added or edited where they are used. All language courses share one list, so there is
no separate Words page. Many words come in at once in two ways, and both show the words to check first:

- *Import* reads a pasted list, Excel (`.xlsx`), CSV or text. Columns are known by their headings (in
  Uzbek, Russian, English or the taught language), else by what is in them. AI fills in what the list
  leaves out: translations, picture, article, reading. Without AI those are typed by hand.
- *Words with AI* writes words on a topic, or picks them from a pasted text.

**Generate with AI** plans units and lessons for a course from a short description. The plan can be
edited before anything is added. The lessons are then written in the background (`ai.course` job):
lecture in three languages, words and sentences or number practice, problems and test questions.
A question is kept only when a second pass, which does not see the answer, finds the same one.
*Write with AI* does the same for one lesson, and *Questions with AI* and *Exercises with AI* let you tick which to add. AI only adds, never replaces, and everything it
writes stays hidden for a teacher to read first. It needs a provider in admin → AI.

Good to know:

- *Premium* steps show a lock; there is no payment yet.
- Lesson videos and files are only served to signed-in users (`Cache-Control: private`).
  They are streamed straight to storage (`PUT /api/admin/media/stream`), so the app never holds a
  whole video in memory. If a reverse proxy sits in front of the app, let it accept request bodies
  of up to 4 GB and keep slow uploads open (nginx: `client_max_body_size 4g;`,
  `proxy_request_buffering off;`, `proxy_read_timeout 3600s;`). Coolify's default Traefik
  needs no change.
- Publishing a book's pages, problems or answers needs the rights to that book. The books are not
  stored in this repository.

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
- **Achievements**: what one counts (best streak, total XP, sessions with no mistakes, lessons
  finished, tests), the steps (one per level, rising), a name, a hint for the
  next level (`{n}` is the next step), an icon and a colour. They show on the student's profile;
  changing the steps moves students' levels at once.

## Checks

```bash
npm run lint
npm run typecheck
npm test               # node:test via tsx (answer checking, formulas, generators, uploads, AI, AI tutor, tracking, news and ads, stories, Telegram sign-in, regions)
```

## Player notes

- **Art**: `public/img/prep/` holds the mascot poses and picture sprites. They were generated with kie.ai
  and cut out to transparent WebP.
- **Test runner** (`app/pages/app/test/[id].vue`):
  - wide screens show every question in one column, with a sticky sidebar for the clock,
    progress grid, counts and finish button;
  - phones show one question at a time.
  - After finishing, the results list every question with its explanation.
- **Reward effects**:
  - `useRewardFx` draws XP sparks and coins flying into the top-bar counters on one canvas;
  - `FxBar` is a canvas progress bar;
  - The leaderboard and the top-bar rank count everyone who earned XP in the period, admins
    included, so an admin who plays sees their own rank.

## Earlier phase 0 notes

- Landing page: hero with an app preview, courses, kinds of exercises, how it works, a live
  "try it" question checked by the server, features, teachers, FAQ.
- Student app: the path and its exercises, checked round by round, and phone tab bar.
- Maths core: `shared/utils/math-check.ts` (numbers as students write them, expression
  equivalence, choices, order, two-part answers) and `shared/utils/math-text.ts` (KaTeX).
