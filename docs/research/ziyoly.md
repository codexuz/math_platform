# Ziyoly.uz: test formats and UI (analysed 17 Dec 2026, logged in)

Ziyoly is a maths-first platform for grades 1–11 with entrance-exam practice. Questions load from
`cdn.testbor.com`, so it runs on the Testbor engine. Maths is MathML (TinyMCE), diagrams are images
(often GeoGebra exports). The data below comes from 8 full tests opened in the browser, with the API
responses saved.

## 1. Test formats

Counts are scored questions. A reading passage is a separate unscored item in the API.

| Test | Sections (scored questions) | Total | Time | Question types |
|---|---|---|---|---|
| **Prezident maktabi, main exam** | Critical thinking 16 · Problem solving 24 · English 40 (4 reading passages) | **80** | **130 min** | Single choice; problem solving has 2 multiple-choice ("tick all") items |
| **Prezident maktabi, screening stage** | Maths 30 | **30** | **60 min** | 28 single choice, 2 multiple choice; 27 of 30 have a picture |
| **Al-Xorazmiy and specialised schools** | Maths 30 · English 15 (1 passage) | **45** | **90 min** | Maths: 26 single, 4 multiple choice; almost all with pictures |
| **Mirzo Ulug'bek school** | Maths 30 · English 15 (1 passage) | **45** | **90 min** | Same shape as Al-Xorazmiy |
| **Grade tests, 1–9** | One section | **30** | **45 min** | Grade 1: single choice with picture answers. Grade 5: 16 fill-in-the-blank, 14 single choice |
| **Grade tests, 10–11** | One section | **30** | **60 min** | Single choice (derivatives, integrals, …) |
| **IQ test** | Logic | **30** | **60 min** | Single choice |

Each test exists in 3 versions (Test 1–3). Every test is free. A card shows rating, time and
taker count (grade 2 has 74 000 takers; PM main tests have 100–450).

No Milliy sertifikat mock exists, even though the catalogue description mentions it. That is the
gap Mathmee targets first.

### Question types seen in the API
- `SINGLE_CHOICE`: 4–6 options; a style sets 1 or 2 option columns.
- `MULTIPLE_CHOICE`: "tick all that apply", up to 8 options (e.g. "which numbers divide 7824?").
- `MATH_FILL_IN_BLANKS`: `{{response}}` boxes inline in the stem, with an optional on-screen key
  set (`inputKeys`, e.g. X V I for Roman numerals).
- `READING`: an unscored passage that the next questions refer to.
- The schema also has fields for matching (`leftItems`/`rightItems`), drag and drop
  (`responsePositions`), tables (`rows`/`columns`), canvas and formula input. None of these
  appeared in the 8 tests.

### Scoring
- The result shows **score, correct count (e.g. 1/45), time and recommendations**.
- Score = percentage: 1 correct out of 45 gave **2.2**.
- No scaled score, band or pass mark, and no estimate for the real exam.

## 2. UI

### Exam runner
- Desktop: questions in one scrolling column; on the right, a time-left card, a numbered grid
  (answered, blank, current) and answered/blank counters.
- A section dropdown in the header jumps between sections.
- A green **Finish test** button opens a confirm modal, then a 5-star "Rate this test" modal.
- Phone: one question per screen, a collapsible progress grid, Back/Continue at the bottom.
- A floating AI chat button sits on every screen, and on phones it covers the Continue button.

### Result page
- Score tiles, a colour-coded answer grid, then every question with the right answer.
- "Explanation: Show" per question.
- Buttons: "Try a new test" and "Back to home".

### Rest of the app
- **Menu**: Home, Learn, Contest, Tasks, Tests, Shop, News, Profile, Settings, Help, Contact.
- **Home**: diagnosed level ("0th grade"), individual plan, stories, top students and schools,
  1-year free grant banner.
- **Learn**: subjects (maths, logic maths, PM preparation, English), grade tracks and topic lessons.
- **Diagnostic** ("Test takes only 10 minutes"): sets your level and lists topics to review.
- **Contest**: random match, join by PIN code, group battle; maths and English games; a daily
  challenge in 5 steps; ranking by day, week, month or year, plus regions and districts.
- **Tasks**: homework from a teacher, AI-made tasks with progress (e.g. "Vocabulary: Alphabet 74%"),
  archive.
- **Rewards**: coins (Zcoin, Tcoin), a shop with physical products and orders, badges,
  certificates, referrals.
- **Profile**: active days, accuracy, coins, weekly mastery, completed topics, practice by day.
- **Money**: Premium subscription (mentor oversight, AI tasks, contests, prizes). A 3-day free
  trial modal opens on top of every page right after first login.
- **Look**: purple and lime, a caped mascot, big rounded cards, Inter font.

## 3. What this means for Mathmee

**Strengths to match**
1. Every test is free, so the catalogue doubles as a funnel.
2. Grade tests for 1–11 with picture answers for little children.
3. Contests: PIN rooms and region rankings drive word of mouth in schools.
4. A 10-minute diagnostic gives each child a level and a plan.

**Weak points to beat**
1. **No Milliy sertifikat, no scaled score, no pass estimate.** Mathmee already has this.
2. Results stop at a percentage; there is no topic breakdown or drill of mistakes.
3. The runner stacks 80 questions on one long page on desktop. Mathmee shows one question at a time
   with a navigator.
4. The premium modal blocks the first session, and the chat button hides Continue on phones.
5. Pictures carry most of the maths (27 of 30), so the content cannot be searched or translated.
   Mathmee keeps maths as LaTeX and shapes as SVG.

**Formats to add as exam templates (phase 4)**
- `pm-main`: 3 sections (16 / 24 / 40), 130 min.
- `pm-screen`: 30 questions, 60 min.
- `ax` and `mu`: maths 30 plus English 15, 90 min.
- Grade checks: 30 questions, 45 min (10–11: 60 min).

**Question types to add**
- "Tick all that apply" (multiple choice).
- Inline blanks with a custom key set.
- Unscored reading passage blocks for English sections.

Note: the counts come from Ziyoly's mocks, not from official PIIMA documents. Check them against
the official specifications before the templates are final.
