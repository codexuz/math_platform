# Bötaloğim design system

Bötaloğim ("my little camel", said to a child) has Böta, a baby camel, as its mascot, and follows Makon's product look: sleek, clean and professional.
Surfaces are white with hairline borders, the brand is a vivid violet, primary actions use a violet
gradient, and the student sidebar is solid violet. Colour is saved for icons, small figures and
the one bold panel on a page, so that it stands out.

The app icon is Böta's head on the violet brand gradient: `public/favicon.png` (rounded),
with `favicon.ico`, `apple-touch-icon.png` and the manifest's `icon-192/512.png` drawn full-bleed
from the same art, since iOS and Android round them themselves. `theme-color` is the sidebar violet.

The code lives in four places:

- `app/assets/css/main.css`: tokens, colour roles, `.tint-card`, `.tone-chip` and `.bg-brand`.
- `app/app.config.ts`: the Nuxt UI component theme.
- `app/utils/brandSidebar.ts`: the violet sidebar styling, shared by the student and admin
  layouts.
- `app/layouts/student.vue` and `app/layouts/admin.vue`: the sidebars.
- `app/composables/useStudentNav.ts`: the sidebar groups, the phone tabs and the More sheet's
  sections.
- `app/components/StudentTabBar.vue`: the phone tab bar.

## Colours

| Role | Value | Used for |
| --- | --- | --- |
| `primary` | Tailwind violet (`#7C3AED` at 600) | actions, links, focus, the selected state |
| brand gradient | violet 500 → 600 → 700 (`.bg-brand`) | primary buttons, the landing hero, one panel per page |
| sidebar | `--color-side` `#5A36D6` (dark mode `#1D1640`) | the student sidebar |
| `secondary` | amber | coins, rewards |
| `success` | jade (custom, `#0BC270` at 500, `#00884D` at 600) | correct answers, done states, progress in the player |
| `warning` | orange | the streak, warnings |
| `error` | rose | wrong answers, destructive actions |
| `neutral` | neutral grey | text, borders (`#ECECF1`), filled inputs (`#F4F4F7`) |
| ink | `#16112B` | headings (`text-highlighted`) |

In light mode `--ui-primary` is step 600, where white text reaches 5.7:1. In dark mode it is
step 400.

Jade is a fresh, slightly cool green defined in `main.css` (`--color-jade-*`, OKLCH hue 155) in
place of Tailwind's emerald. 500 is the vivid fill for bars, icons and the confetti green; 600
carries white text (4.55:1) and is `--ui-success` in light mode, 400 in dark mode.

## Colour roles

A `.tone-*` class sets four variables:

- `--tone`: icons and bars.
- `--tone-ink`: text, at least 4.8:1 on white and on the soft fill.
- `--tone-soft`: an icon chip or a selected row.
- `--tone-ring`: its border.

The tones are `violet`, `grass` (jade), `red` (rose), `grape` (fuchsia), `sun` (amber), `sky`
(blue), `orange`, `pink`, `rose` and `teal`. They tell apart the items in a group, for example
the four analytics cards (green check, pink target, blue clock, magenta calendar, as on Makon)
and the kinds in the study plan.

- `.tint-card` is a white card with a 1px border and a 16px radius. Its tone colours only icons
  and titles.
- `.tone-chip` is a square icon chip: the vivid icon on the soft fill.
- `.tint-ink` gives a heading the tone's text colour.

## Layout (student app)

- **Sidebar**: solid violet, with white rows. The current row sits on a `white/20` pill.
  - Collapsed, every row (and the account button) is a 40px square centred on the rail, so the
    pill sits evenly around its icon.
  - The app's five tabs (path, tests, ranking, missions, profile), then Rewards. The footer says who is playing and leads to the profile.
  - The section labels are uppercase, as on Makon, because they name groups.
- **Top bar**: page title, today's XP, a solid orange streak pill, coins, rank.
- **Phones** (below `lg`): no sidebar and no menu button.
  - The top bar shows the logo and the game stats. The page title stays for screen readers only.
  - The tab bar is the app's: the five tabs with icon and name, violet when current. A count on
    missions says how many rewards wait. The tests tab is the list of mock tests:
    one line from the mascot, then a tile for each test with its questions and time. A done one says the best result.
  - A course is one path, without levels, and it opens at the learner's place.
- **Games** (Vazifalar, under the day's tasks): tug of war is a wide strip in its own warm colours, the
  others are white tiles, two in a row, with a drawn sign on the game's colour and the best score.
  - Colours are in `ARCADE_LOOK` (`shared/look.ts`). A game's colour is on its sign and its clock only;
    buttons stay violet, and right and wrong keep their green and red.
  - A round has one bar on top (X, the clock, the seconds or lives), one line of what to do with the
    score, the question in the middle, and the answers at the bottom, in reach of a thumb.
  - Nothing depends on a gesture or on motion alone: the swipe has two buttons, and with reduced motion
    the falling word stands still over a bar that runs out.
- **Languages** carry a drawn SVG flag, never a flag emoji: Windows shows those as two letters, and phones
  draw them differently. The set is `shared/flags.ts`, with a hairline edge around each.
  - The interface's languages: `FlagIcon` on the site, `Flag` in the app. The code or the name sits beside it.
  - Courses: `CourseSign` on both. A language gets its flag; maths and other subjects keep their emoji, in
    the same width. A flag emoji an admin picks for a course is drawn too.
- **Signing in**: one narrow column (400px): a title, one line, the number with a fixed +998, one violet
  button, then Telegram's and Google's in the outlined style, so only one button is loud. Google's mark keeps
  its four colours (`GoogleMark`), never one of ours. On iPhones the app has the number, a password with a show button, and one
  violet button; logging in and signing up are the same screen, turned with the link under it. The button is never
  greyed out; an unfinished number is explained under the field.
  - **Welcome** (`WelcomeShow`, the app's `welcome.tsx`): three violet pages where Böta asks over a white
    card with a small exercise: a sum, the meaning of a word, a chest. The round answers a tap; nothing moves by itself.
    On wide screens it fills the panel beside the login; on phones it is `/welcome`, before the login.
  - The onboarding questions stand alone in the middle, without the panel: one question a page, Böta beside
    it, a bar with the page number, answers as cards with a tick, and *Continue* pinned at the bottom.
    The same question (`AboutQuestion`) opens from its row in the profile.
  - **Date of birth** (`DateSelect`, the app's `date-select.tsx`) is three wheels: day, month, year. What stands in
    the violet band is chosen. Each wheel starts on its own name, so nothing is chosen until it is turned. On a
    computer it also turns by dragging, by the arrow keys, and by typing the number.
- **Stories**: moving between stories turns a 3D cube, as on Instagram. Each story is a face,
  and the next one waits on the right face.
  - A sideways swipe turns the cube with the finger. It settles past 28° or on a flick.
  - Faces darken as they turn away. The first story gives a little and then resists.
  - Taps, the side buttons and the end of a story turn it in 460 ms.
  - With reduced motion the story changes at once.
  - The app turns the same cube natively (`mobile/src/lib/cube.ts`). React Native cannot move a view in depth, so the depth is worked into the face's size.
  - A picture is never cropped. On a longer screen its top and bottom rows stretch to the edges.
- **News and ads over a screen**: a bottom sheet or a full page. The label says *Yangilik* or *Reklama*.
  - A dark ring in the picture's top right corner counts the seconds, then turns into a cross. Until then the backdrop, Esc and Android's back button do nothing.
  - The button is never held back.
- **Home**:
  - The greeting and today's session (gradient button plus a white button) sit on the left.
  - The exam countdown (days, hours, minutes) and a score card with Böta on the stairs sit on
    the right.
  - Below: the analytics row of four stat cards, today's study plan (round checks, a kind badge,
    a white Start button), quests, the daily contest (the one violet panel), the leaderboard,
    charts and games.
- **Darslar** (lessons), laid out like Ziyoly's Learn pages:
  - The course list is a grid of cards like Ziyoly's grade cards: a round mark in a bright colour
    (`CourseMark`: the book's part number, or its first letter, or its cover), a star, the title,
    "N ta mavzu · K ta video" and a thin progress bar (topics whose problems are solved). The course to carry on with has a violet border and a
    filled star.
  - Beside it (above it on phones) sits the mascot card: a speech bubble with the next lesson
    («…» darsini davom ettiramizmi?), the course's progress and a 3D amber button.
  - A **course page** (`/app/lessons/:slug`) is one focused `PlayerShell` (`4xl`): the course
    title in the header and a green bar for the exercises done. Under it a segmented control of
    three equal tabs on a grey track (`bg-elevated`; the active one white with violet text), each
    with an icon and a count: **Mashqlar**, **Video darslar**, **Testlar**. The course switcher
    sits beside it. The tab is kept in `?tab=`. Every tab lists the topics in chapter cards
    (`ChapterCard`), as on Ziyoly: grey cards (`bg-elevated`) in two columns on large screens (the
    first half of the chapters on the left, the rest on the right; the page widens to `6xl`). A
    card's header is a button that folds it in and out: the chapter's name, "1-bo'lim | 5 ta
    mavzu" (or "K ta video", "K ta test"), and on Mashqlar and Testlar a thin green bar with
    done/total; the chevron sits in its own column behind a hairline. An open card has a rule
    under its header. Each tab starts with one card open, the first with work left. Inside, rows
    are led by 40 px numbered circles (`TopicCircle`: the number, a green check when done, a
    lock, or a spinner while starting) joined by a rail (`TopicRail`) that turns green after a
    finished topic. Topics outside any chapter get a card of their own ("Boshqa mavzular"); a
    course without chapters is one headerless grey card.
  - **Mashqlar**: the topics with exercises. A row shows the title and a small status
    (Boshlash, Davom ettirish · 2/5, Bajarildi · 4/5 to'g'ri) and its action on the right; the
    whole row starts or continues the exercises.
  - **Video darslar**: the topics with videos ("N ta video · 4:02"). A row unfolds (the first one
    starts open) into a grid of video cards: a 16:9 tinted top with a solid play disc (or the
    poster), the length and a watched bar, then the video's title. A card opens the topic's
    video lesson at that video.
  - **Testlar**: a short note (timed, no AI or hints, score at the end), then the topics with a
    test: "N ta savol · M daqiqa", the last result, a link to it, and Boshlash / Davom ettirish
    / Qayta topshirish. The test runs in the test runner (clock, progress grid, finish
    modal) and its results page has no AI explanations; back goes to `?tab=tests`.
  - **Only exercises count.** A topic is done once its exercises are finished; videos and tests
    never mark anything done.
- **Player** (`PlayerShell`, after Ziyoly's lesson player): the video lesson and the exercises
  are separate focused pages with no sidebar and no tab bar.
  - The header has the logo, "← Ortga qaytish" and the title centred (phones: back and home
    icons, then the title). Under it a thick green progress bar (`FxBar`, 16px) and grey chips,
    then a breadcrumb over a `3xl` column.
  - The **video lesson page** (`/app/lesson/:id`; back goes to the course's Video darslar tab)
    is a column of white cards: a heading card, then one card per step with a round icon,
    "N-qadam · kind" and the title. Videos are 16:9 on black with `rounded-xl`; problem markers
    are chips under them (time in mono, then the label), and the one being watched turns
    violet. Files are grey rows with Open and Download.
  - The **exercise page** (`/app/practice/:id`) shows one problem at a time; leaving goes back to
    the course page. A problem is a white card: "Savol N" and an outlined *Izoh bildirish*
    (report) button on the right, the options as large 3D cards (2px border, 4px bottom edge),
    and a centred green 3D *Javobni yuborish*. There are no videos in exercises. After
    answering, the feedback banner slides up.
- **AI ustoz** (the tutor, `TutorChat`), after Ziyoly's Mentor chat:
  - Closed, it is a dark pill in the bottom-right corner (the mascot and "AI ustoz"), above the
    phone tab bar. On player pages (`shell`) it sits lower and, on phones, shows only the
    mascot. On a problem it hides once answered; the open panel then sits above the banner.
  - Open, it is a docked panel (25rem × 40rem, can be widened) with a hairline border and a big
    shadow; on phones it fills the screen. The header has the mascot, "Böta ustoz", a green
    dot with "Jonli AI", then start over, widen and close.
  - Messages: the student's in solid violet bubbles on the right, the tutor's in grey on the
    left, with formulas and bold. Video moments are small violet chips with a play icon. A new
    chat opens with a greeting and three suggestion chips (outlined violet) that fit the place.
  - The input is one rounded box: camera, the text (grows to 5 lines; Enter sends), and a 3D
    violet send button. Under it, "AI ham xato qilishi mumkin" and the messages left today.

## Layout (admin)

- **Sidebar**: the same solid violet sidebar.
  - Overview and Statistics are at the top.
  - Below them are labelled groups: Content (Courses, Question bank, Media),
    Growth (stories, ads, rewards) and Settings (AI, sign-in, jobs, users).
  - "Student app" is at the bottom and the admin's name is in the footer.
- **Overview**: a greeting with Courses (gradient) and Write with AI (white), four stat
  cards, a list of the topics with the fewest questions, and shortcuts.
- **Statistics**: the KPI cards have coloured icon chips. The change since the previous period
  shows in jade (up) or orange (down).
- **Tables** sit in a white panel with a hairline border. Inside a card, pass
  `:ui="{ root: 'rounded-none ring-0' }"`.
- **Courses** (`/admin/courses`): a count, a search, and a card per course (subject, status, name,
  what is in it under a hairline). The whole card opens it; ⋯ holds the rest.
- **Course builder** (components in `app/components/builder/`), laid out like the builder of
  the owner's ERP:
  - `/admin/courses/:id`, a `4xl` column: badges and the two *add* buttons, *Content | Results*,
    then a card per unit. A lesson row has one icon that says its state
    (violet: shown, crossed eye: hidden, dashed ring: empty, spinner: AI is writing) and one line
    about what is in it, which says Hidden or Empty in words too. Order is changed with ↑ ↓.
  - `/admin/lessons/:id`, a `3xl` column: place in the course, what is missing (orange), settings,
    then *Lecture* and *Exercises*. A block looks as learners see it (`LessonBlock`, shared with the
    student page) until its pencil turns it into its editor, with a violet border. Practice and
    questions open in windows (`useOverlay`). *Add* buttons sit under what they add to.
  - Everything is saved by a button next to it. Leaving with something unsaved asks first. A change
    that shows on the page gets no toast.
  - *Preview* swaps the editor for a list of parts and a phone: `/admin/preview/:id` in an iframe,
    told by `postMessage` which part to open and in which language.
  - `BuilderLangs` (UZ RU EN next to a field) shows an open ring for a language without text.
    Placeholders in RU and EN show the Uzbek text, which learners see until it is translated.
  - What comes in many at once (words, exercises, questions) is a window of two steps: what is wanted,
    then the drafts with ticks. Missing fields have an orange ring, and nothing is added until they are filled.
  - A window that only asks for a name is `NameModal`; one that deletes is `Confirm`, and says
    what is lost.
- **Answer feedback** (`FeedbackBanner`, practice): Duolingo's bottom banner. It slides up,
  tinted green (right), amber (partly) or red (wrong).
  - It shows a verdict (a word of praise when right), the correct answer and the student's
    struck-through answer.
  - A Solution toggle and a flag to report the question sit top right. Reports land in the question
    bank (`/admin/questions`, from the Overview's questions card) under Reported.
  - Continue is a full-width 3D button in the verdict's colour on phones, and on the right on
    larger screens.
- **Podium** (`RankPodium` on the website, `podium.tsx` in the app; sizes and colours in `shared/look.ts`):
  three SVG blocks in shades of the brand violet, seen from a little above, with the first in front. Only the
  winner's crown is gold.
- **Ranking page**: the switch between this week and all time stays at the top. On scroll the podium moves at
  half the speed, shrinks and fades while the list slides over it; with reduced motion it scrolls plainly.
  A learner outside the list sees their own row at the bottom.
- **Inputs, selects, textareas**: filled grey (`bg-elevated`) with no border. On focus they turn
  white with a 2px violet ring.
- **Text editor** (`AdminTextField`, admin question texts, options, solutions, lesson notes and
  summaries): a visual editor, so nobody types `$…$`, `**…**` or LaTeX.
  - A filled grey field like the inputs. Long texts have a toolbar: Bold, Formula, quick
    fraction / power / root buttons, and Picture. One-line fields (options) have Formula and
    Picture at the end, and Enter does nothing.
  - Formulas show as the student sees them (KaTeX) and turn violet on hover. A click opens the
    formula dialog (`MathFormulaDialog`): a MathLive field where `/` makes a fraction and `^` a
    power, buttons for school structures (fraction, mixed number, power, roots, brackets,
    degrees, segment) and symbols, a "Students see" preview, and "On its own line".
  - Ctrl+M opens the dialog, and typing `$x^2$` still turns into a formula. Pasted text keeps its
    formulas; pictures can be pasted or dropped.
  - The value stays the same plain text (`mathTextToDoc` / `docToMathText` in
    `shared/utils/rich-text.ts`), so older content and the student pages don't change.
- **Tabs**: the `pill` variant is a segmented control, a white pill on a grey track. The ranking's is violet on pale violet.
- **Badges**: semibold, `rounded-md`, coloured text on a tint.
- **Answer options** (`QuestionView`):
  - Rows are 3D cards: a 2px border, a 4px bottom edge that flattens when pressed, `rounded-xl`,
    at least 64px tall.
  - A picked answer is violet (border, ring and tint).
  - Right and wrong use jade and rose.
- **Type**: one family, Onest, which covers Uzbek Latin and Cyrillic. Headings are semibold with
  -0.02em tracking.

## Bars and headings in the app

Every screen opened from a lesson has one bar and no second heading: a round X on the left, the title, and at
most one thing on the right, the clock of a timed test. The AI tutor is a violet round button with a spark,
floating over the bottom corner of a lecture or a question; the page keeps free space at its end for it.

- **Sheets** slide up once, keep their content while they close, and change it in place: never two sheets at a time.
- **Cards and fields are compact:** 48–60 px high, the title on one line with an ellipsis, at most one line of
  detail. What a card leaves out is on the screen it opens; a word opens in place.
- **Facts about an exercise** (questions, time, pass mark) are full-width rows, one under the other.
- **A test is one column,** in the app and on the website's phone view: the clock in the bar, a thin line of how
  much is answered, "4 / 11" (it opens all the numbers) with the flag opposite, the question, its answers one
  under another, then one full-width button with "Previous question" under it. No card around the question.
- **A result** is a short centred summary, three numbers in one strip, then the questions as a list, one line
  each. A question opens in place as it was answered, with the right answer and the solution.
- **Blanks in a sentence** are light boxes on a line, in evenly spaced lines of text; the keys offered share one
  full-width row under the sentence.

## The path (app and website)

One quiet surface and one shape, repeated (`mobile/src/components/map`, `app/components/path`). Sizes and
colours are in `shared/look.ts`, so the two cannot drift apart:

- **Blocks** walk from side to side over four columns, so each has a free side for its number, name and stars.
- **Colour is the state:** violet to play, green done, amber a checkpoint, grey locked. Nothing else is coloured.
- **The current unit** opens with a violet card (grade, title, progress, mascot); the others with a line and their name.
- **Motion:** only the *Boshlash* bubble moves by itself, and not with reduced motion. A block sinks when pressed.
- Light and dark use the same shapes; only the locked blocks change colour.

### Exercises

For learners who mean it: a question, its answers, one button. No scenes, falling things or clocks
(`app/components/game`, `mobile/src/components/game`).

- **Top to bottom:** a thin bar with the count, what to do, the question on a grey card (or a player with
  *Slowly*), the answers, *Check*.
- **Answers** are plain tiles with a thick lower edge: letters A–D to choose one, boxes to mark several, a table
  to classify, ruled lines for a sentence, a field to write in. Violet is chosen, green right, red wrong.
- **Maths looks like maths:** fractions are drawn as fractions and the unknown is a box (`labelParts`).
- **The panel** under a checked round is green or red and always gives the full right statement.
  *N in a row* over the bar is the only praise on the way; the mascot waits for the results.
- On a computer the keys 1–9 choose and Enter checks and goes on.

## Illustrations

- All illustrations were generated with kie (nano-banana) as flat vector art.
  - They have even deep-indigo outlines and solid, saturated fills.
  - The palette is violet `#7C3AED`, orange `#F97316`, yellow `#FACC15`, pink `#EC4899`,
    emerald `#10B981` and sky `#0EA5E9`.
- Böta is a baby camel on two legs: caramel fur (`#FBBE66`), cream muzzle and belly, a brown topknot and
  hooves, and a violet backpack. Every pose is drawn from one reference picture; keep the backpack in all of them.
- Assets are transparent webp:
  - `public/img` (mascots and landing; the samples of exercises there are drawn by `LandingSample`),
  - `public/img/game` (384px squares),
  - `public/img/prep` (schools, sections and mascot poses),
  - `public/img/stories` (9:16 covers).
- The question figures (`pic-*`) are left as they are.

## Motion

- Durations are 150–300ms with ease-out curves (`cubic-bezier(0.16, 1, 0.3, 1)` for pops).
- There is no bounce or elastic easing.
- Motion that runs on its own is limited to the mascot bob and the reward effects.

## Checks

- The Impeccable skill's detector (`impeccable detect app`) reports no findings.
- Text contrast is at least 4.5:1:
  - white on violet 600: 5.7:1;
  - sidebar rows: 5.6:1;
  - sidebar labels: 4.7:1;
  - tone ink on its soft fill: 4.8 to 6.5:1.
- Large numerals on the podium reach at least 3.5:1.
