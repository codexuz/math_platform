# Mathmee design system

Mathmee keeps its own brand (dodger blue, sun yellow, Piko the π mascot) and borrows Ziyoly's
component language: chunky buttons with a coloured lip, tinted cards with one colour per section,
pill filters and roomy rounded inputs. The app pages are built to be used every day, so they stay
calm and fast to scan. The landing page sells, so it leans on colour and the mascot.

Everything below is in three files: `app/assets/css/main.css` (tokens and tones),
`app/app.config.ts` (the Nuxt UI component theme) and `app/composables/useStudentNav.ts`
(the colour of each section).

## Colours

| Role | Scale | Used for |
| --- | --- | --- |
| `primary` | dodger (`#1E90FF`) | actions, links, focus, the selected state |
| `secondary` | sun (amber) | coins, rewards, XP |
| `success` | grass (lime green) | correct answers, "start test" buttons |
| `neutral` | slate | text, borders, surfaces |

`--ui-primary` is step 600 in light mode (white text on it reaches 4.8:1) and 400 in dark mode.
Accent colour marks only an action, a selection or a state. It is not decoration.

## Section tones

Each section of the student app has a tone: a class that sets `--tone`, `--tone-ink` (text),
`--tone-soft` (fill) and `--tone-ring` (border and lip).

| Section | Tone |
| --- | --- |
| Home | `tone-blue` |
| Topics | `tone-grass` |
| Tests | `tone-red` |
| Contests | `tone-grape` |
| Ranking | `tone-sun` |
| Quests | `tone-sky` |
| Shop | `tone-orange` |
| Mistakes | `tone-rose` |
| Analytics | `tone-teal` |
| Profile | `tone-pink` |

The sidebar and the phone tab bar colour the active item with its tone. Inside a page, tones tell
apart the things in a group: stat tiles, plan steps, games, exam cards.

- `.tint-card` is a tinted card: soft fill, a 1.5px ring and a 3px lip, all in the tone, with a
  20px radius.
- `.tint-ink` gives a heading the tone's text colour.
- Body text on a tint uses `text-toned` or `text-muted`, not the tone colour.

In dark mode the tones are mixed from the same hue: ink at 45% white, fill at 14% over the page
background and ring at 38%. Measured contrast of `tint-ink` on `tint-card` is 4.85 to 6.65:1 in
light mode and 7.5 to 9.6:1 in dark mode. `text-toned` is above 6.9:1 in both.

## Components

- **Buttons**: `rounded-xl`, bold, with a 3px lip under solid and outline buttons, made from the
  button's colour darkened 30%. A pressed button moves down 3px and loses the lip. Soft, ghost and
  link buttons have no lip. Solid `success` uses dark text on lime.
- **Cards**: `rounded-2xl`, a 1.5px ring and a 3px lip on outline cards. Don't put a card inside a
  card. Inside a card, use rows (an icon bubble, a title, a line of description, an action) or tint
  tiles.
- **Inputs, selects, textareas**: `rounded-xl`, a 1.5px ring and `px-3.5 py-2.5`. On focus they
  get a 2px primary ring and a soft 4px halo.
- **Filters**: the `pill` variant of `UTabs`. Pills are outlined and get a primary tint when active.
- **Answer options** (`QuestionView`): 2px border and a 3px lip in the state colour (accented,
  success or error). The press moves 3px.
- **Feature icons**: a 44px rounded bubble in the primary tint (`pageFeature`).
- **Modals**: a dark overlay, `rounded-3xl` and an extra-bold title.

## Motion

150–250ms, with ease-out curves (`cubic-bezier(0.16, 1, 0.3, 1)` for pops). No bounce or elastic
easing. Hover lifts are at most 4px.

## Checks

- The Impeccable skill's detector (`impeccable detect app`) reports no anti-patterns: no gradient
  text, side-stripe borders, nested cards, bounce easing or purple gradients.
- Text contrast is at least 4.5:1 in light and dark mode.
