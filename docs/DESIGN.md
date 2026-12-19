# Mathmee design system

Mathmee keeps Piko, its π mascot, and follows Makon's product look: sleek, clean and professional.
Surfaces are white with hairline borders, the brand is a vivid violet, primary actions use a violet
gradient, and the student sidebar is solid violet. Colour is saved for icons, small figures and
the one bold panel on a page, so that it stands out.

The app icon is the logo's white π on the violet brand gradient: `public/favicon.svg` (rounded),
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
- `app/components/StudentTabBar.vue`: the phone tab bar and its More sheet.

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
  - Home, then labelled sections: Practise, Progress, Rewards. There is no exam switcher: the
    Tests page filters by school, and the student's own exam is set in Settings.
  - "Coming soon" items are at the bottom and the account is in the footer.
  - The section labels are uppercase, as on Makon, because they name groups.
- **Top bar**: page title, XP goal, a solid orange streak pill, coins, rank.
- **Phones** (below `lg`): no sidebar and no menu button.
  - The top bar shows the logo and the game stats. The page title stays for screen readers only.
  - The tab bar at the bottom has icons only: Home, Topics, Tests, Contests and More. Each has
    an aria-label, and the current one sits on a `primary/12` pill.
  - More opens a bottom sheet: the student and their exam, the other sections
    as tiles (four to a row), then Settings, Admin, language and Log out.
- **Languages** carry a small SVG flag (`FlagIcon`: Uzbekistan, Russia, the UK) with a hairline
  edge, in the top-bar menu, the More sheet and Settings. The flag never stands alone: the code
  or the language's name sits beside it.
- **Stories**: moving between stories turns a 3D cube, as on Instagram. Each story is a face,
  and the next one waits on the right face.
  - A sideways swipe turns the cube with the finger. It settles past 28° or on a flick.
  - Faces darken as they turn away. The first story gives a little and then resists.
  - Taps, the side buttons and the end of a story turn it in 460 ms.
  - With reduced motion the story changes at once.
- **Home**:
  - The greeting and today's session (gradient button plus a white button) sit on the left.
  - The exam countdown (days, hours, minutes) and a score card with Piko on the stairs sit on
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
  - A **course page** is Ziyoly's O'rganish page, in the focused `PlayerShell` (`6xl`): "O'rganish"
    in the header (the chapter's name while one chapter's videos are open), no bar and no
    breadcrumb, then three tab pills ("N ta mavzu", "K ta video dars", "Diagnostika"; white with
    a border, `primary/10` when active; they scroll sideways on phones) and the course switcher
    on the right (under the tabs on phones). The tab and chapter are kept in `?tab=` and `?unit=`.
  - **Mavzular**: a lesson is a topic. Chapters (lessons that share a section) are grey cards
    (`bg-elevated`, open or not) in two columns: the chapter, "N-dars | K ko'nikma", a thin
    solved/total bar and the chevron in its own bordered column; an open card has a rule under
    its header. The first chapter with work left starts unfolded: 44 px outlined slate circles
    numbered within the chapter, on a slate rail that turns green as topics are solved; the
    title and a small grey status (Boshlash, Davom ettirish · 2/5, Bajarildi · 4/5 to'g'ri).
    An **assessment** (O'zlashtirishni baholash, set in the topic editor) has a flag in place of
    its number. Every row opens the **topic page**.
  - **Video darslar**: a card per chapter with videos, in colours taken in turn (sky, violet,
    green, amber, blue, red, pink, cyan, purple): a tinted top with "N-BO'LIM" and the chapter,
    a white bottom with a solid camera icon, "K ta video dars" and a chevron in a tinted circle.
    A card opens the chapter's video lessons (`?unit=N`) in its colour: a tinted 2:1 top with a
    solid play disc (the poster when there is one), a dark diamond for premium (a lock when
    closed), the length and a watched bar, then the title. They open `/app/lesson/:id/video`.
  - **Diagnostika**: one violet-tinted card: the course name in an outlined pill,
    "Diagnostika testi", "«Kurs» mavzularini qay darajada o'zlashtirganingizni sinab ko'ramiz!",
    questions and minutes, the last result, a wide Boshlash and the illustration on the right.
  - The **topic page** (`/app/lesson/:id`, Ziyoly's skill page): the course in the header, a
    breadcrumb (Darslar › course › "N-bo'lim: chapter"), the title (a flag for an assessment),
    one line about where it sits, the summary, **Mashg'ulotni boshlash ›** (Davom ettirish ·
    2/5, or Qayta yechish with the last result) and *Video darsni ko'rish*; then **Namunaviy
    savol**, the first problem's text (and picture) in a white card with the start button
    again; then "«chapter» bo'limidagi mavzular", a bordered list with small numbered circles,
    this topic on a grey band; then "Kurs: barcha mavzular ›".
  - **Only problems count.** A topic is done once its problems are finished; watching videos
    is remembered (the watched bar) but never marks anything done. A topic without problems
    says "Video dars" or "Masalalar tez orada" and is left out of the progress.
- **Player** (`PlayerShell`, after Ziyoly's lesson player): the video lesson and its problems
  are separate focused pages with no sidebar and no tab bar.
  - The header has the logo, "← Ortga qaytish" and the title centred (phones: back and home
    icons, then the title). Under it a thick green progress bar (`FxBar`, 16px) and grey chips
    (problem count, time or topic number), then a breadcrumb (course → topic → Mashq) over a
    `3xl` column.
  - The **video lesson page** (`/app/lesson/:id/video`; back goes to its chapter's videos) is a column of white cards: a heading card
    ("N-mavzu", Bajarildi once its problems are solved), then one card per step with a round
    icon, "N-qadam · kind" and the title. Videos are 16:9 on black with `rounded-xl`; problem
    markers are chips under them (time in mono, then the label), and the one being watched
    turns violet. Files are grey rows with Open and Download. There is no "finish" button: the
    bar shows the problems answered.
  - The topic's problems are the last, tinted card (`primary/5`) with the last try and
    Masalalarni yechish, Davom ettirish or Qayta yechish. They open the **problem page**
    (`/app/practice/:id`), one problem at a time; leaving goes back to the topic page.
  - A problem is a white card: "Savol N", a green outlined *Videoni ko'rish* pill and an
    outlined *Izoh bildirish* (report) button on the right, the options as large 3D cards
    (2px border, 4px bottom edge), and a centred green 3D *Javobni yuborish*. The video is the
    teacher's video at that problem's marker, or else the first video of a lesson on the same
    topic (`problemVideo`), in a modal. After answering, the feedback banner slides up.
  - The lesson page ends with previous and next.
- **AI ustoz** (the tutor, `TutorChat`), after Ziyoly's Mentor chat:
  - Closed, it is a dark pill in the bottom-right corner (the mascot and "AI ustoz"), above the
    phone tab bar. On player pages (`shell`) it sits lower and, on phones, shows only the
    mascot. On a problem it hides once answered; the open panel then sits above the banner.
  - Open, it is a docked panel (25rem × 40rem, can be widened) with a hairline border and a big
    shadow; on phones it fills the screen. The header has the mascot, "Mathmee ustoz", a green
    dot with "Jonli AI", then start over, widen and close.
  - Messages: the student's in solid violet bubbles on the right, the tutor's in grey on the
    left, with formulas and bold. Video moments are small violet chips with a play icon. A new
    chat opens with a greeting and three suggestion chips (outlined violet) that fit the place.
  - The input is one rounded box: camera, the text (grows to 5 lines; Enter sends), and a 3D
    violet send button. Under it, "AI ham xato qilishi mumkin" and the messages left today.

## Layout (admin)

- **Sidebar**: the same solid violet sidebar.
  - Overview and Statistics are at the top.
  - Below them are labelled groups: Content (questions, topics, tests, exam formats, media),
    Growth (stories, ads) and Settings (AI, sign-in, jobs, users).
  - "Student app" is at the bottom and the admin's name is in the footer.
- **Overview**: a greeting with New question (gradient) and Write with AI (white), four stat
  cards, a list of the topics with the fewest questions, and shortcuts.
- **Statistics**: the KPI cards have coloured icon chips. The change since the previous period
  shows in jade (up) or orange (down).
- **Tables** sit in a white panel with a hairline border. Inside a card, pass
  `:ui="{ root: 'rounded-none ring-0' }"`.
- **Lesson editor** (`/admin/lesson/:id`): laid out like the student's lesson page, in the
  same `PlayerShell` (`home="/admin"`, `game` off, `width="4xl"`).
  - The header has Back to course, the title in the centre, then Unsaved, Preview and Save.
  - The bar counts the steps that are ready to save. Beside it are the step count and the
    UZ / RU / EN switch for the language being edited.
  - Cards in order:
    - a heading card (status and premium badges, a large title, the summary);
    - a settings card (chapter, status, premium);
    - the topic's problems, in the player's violet tint (`AdminQuestionList`: search the bank
      or paste numbers, reorder, up to 60);
    - under a "Video lesson" rule, one card per step, headed as in the player: a round icon,
      "Step N · kind", and the step's title, dimmed when it has none. Moving and removing sit
      on the right. A step that can't be saved yet gets an amber icon and says why.
  - It closes with a dashed "Add the next step" card of three tiles (Video, Note, File), then
    Delete lesson.
- **Course** (`/admin/lessons/:id`): the topics in order, under grey chapter rows, each with its
  problem count (violet), videos and files; the settings card adds the **Diagnostika** test.

## Layout (landing)

- **Header**: white, with Log in as a white outline button and Start as the gradient button.
- **Hero**: a centred `.bg-hero` panel (the sidebar's indigo violet with a soft glow, plus the
  `.brand-dots` grid), white headline and buttons. A browser frame holding a real screenshot of
  the student home (`/img/app-home.webp`) overlaps its bottom edge.
- **Mission line**: one large centred sentence under the hero.
- **Exams**: white cards, each with a tinted image tile in its school's tone.
- **Facts**: lavender bento cards (`bg-primary-50`, `ring-primary-100`) with true figures only
  (3 schools, grades 4–8, 3 subjects, 3 languages) and a tall violet Piko card with a CTA.
  No invented student counts, logos or testimonials.
- **Other sections** (students, how it works, try it, features, parents) are white cards with
  tone chips. Illustrations sit in a lavender panel; the teachers block is a lavender panel too.
- **FAQ**: two columns, title and a short line on the left, accordion cards on the right.
- **Closing CTA**: a second `.bg-hero` panel with Piko and a white button.
- **Footer**: solid `bg-side` (dark `bg-side-dark`) with white text; links at 85% white.
- Sections use a tighter padding than Nuxt UI's default (`py-14 sm:py-16 lg:py-20`).
- Keep the section ids `exams`, `how`, `try`, `parents`, `teachers` and `faq`: the header and
  footer link to them.

## Layout (log in and sign up)

- `layouts/auth.vue` is a split screen. On wide screens a `.bg-hero` panel on the left holds
  Piko, the hero promise and three true benefits; on phones it is hidden and the logo shows
  above the form.
- The form sits in a plain white column with left-aligned headings and `xl` buttons. Piko sits
  in a lavender tile next to (onboarding) or above (log in) the title.
- Onboarding shows its progress as four violet bar segments with "Step n of 4" and the step
  name, in place of a stepper. Schools are full-width radio cards with the picture in a lavender
  tile; the chosen card gets a violet border and a light violet fill. The "about you" step asks
  name and grade, then region and district (searchable menus; the district waits for the region),
  then the school.
- Telegram's own blue `.tg-auth-button` (styled by its script) sits above the form, full width,
  with a "yoki" divider. Links to sign up say *Ro‘yxatdan o‘tish*.

## Components

- **Corners**: moderate. Nuxt UI derives every radius from `--ui-radius` (0.25rem): `lg` 8px,
  `xl` 12px for buttons, `2xl` 16px for cards, `3xl` 24px for hero panels. Avoid
  `rounded-full` on text buttons; keep it for round icon buttons, avatars and dots.
- **Buttons**: 3D, as on Duolingo. `rounded-xl`, bold.
  - Solid buttons have a darker edge under the face (`.btn-3d`, colour in `--edge`). Pressing
    sinks the button 3px onto it. Disabled buttons keep a faded edge.
  - Primary solid uses the violet gradient on a `primary-800` edge.
  - `neutral` outline is the white button: a grey border and a 3px grey edge (`.btn-3d-thin`).
  - Success runs a jade 500 → 600 → 700 gradient on an 800 edge, like the violet. Warning and
    error use their 700 or 600 step with white text on a darker edge.
  - With reduced motion, the press does not move.
- **Cards**: `rounded-2xl`, a 1px border, white. Don't put a card inside a card.
- **Answer feedback** (`FeedbackBanner`, practice): Duolingo's bottom banner. It slides up,
  tinted green (right), amber (partly) or red (wrong).
  - It shows a verdict (a word of praise when right), the correct answer and the student's
    struck-through answer.
  - A Solution toggle and a flag to report the question sit top right. Reports land in admin
    → Questions → Reported.
  - When a lesson marks the question, a *Video yechim* button opens the teacher's video in a
    modal, already at that problem.
  - Continue is a full-width 3D button in the verdict's colour on phones, and on the right on
    larger screens.
- **Podium** (`PodiumBlock`, ranking and contest rooms): SVG blocks with a lit top face in
  perspective, a front that darkens towards the floor, a bevel and a pressed-in number. First is
  gold, second violet, third coral.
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
- **Tabs**: the `pill` variant is a segmented control, a white pill on a grey track.
- **Badges**: semibold, `rounded-md`, coloured text on a tint.
- **Answer options** (`QuestionView`):
  - Rows are 3D cards: a 2px border, a 4px bottom edge that flattens when pressed, `rounded-xl`,
    at least 64px tall.
  - A picked answer is violet (border, ring and tint).
  - Right and wrong use jade and rose.
- **Type**: one family, Onest, which covers Uzbek Latin and Cyrillic. Headings are semibold with
  -0.02em tracking.

## Illustrations

- All illustrations were generated with kie (nano-banana) as flat vector art.
  - They have even deep-indigo outlines and solid, saturated fills.
  - The palette is violet `#7C3AED`, orange `#F97316`, yellow `#FACC15`, pink `#EC4899`,
    emerald `#10B981` and sky `#0EA5E9`.
- Piko is a bright violet (`#8B5CF6`) ball with a lavender belly, a white π and orange sneakers.
- Assets are transparent webp:
  - `public/img` (mascots and landing),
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
