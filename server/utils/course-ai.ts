/**
 * Pure helpers around the course generator, free of Nuxt so tests can import them: what the model is
 * asked for, and turning its reply into an outline, words, practice and questions the builder can store.
 * Anything the model gets wrong is left out here, never guessed.
 */
import type { Localized, QuestionContent, QuestionText } from '../../shared/utils/bank'
import { questionProblem } from '../../shared/utils/bank'
import type { Activity, ExerciseKind, MathsSkill, Word, WordForms, WordPart } from '../../shared/utils/rounds'
import { MATHS_SKILLS, SKILL_GAMES, WORD_GROUPS, WORD_PARTS } from '../../shared/utils/rounds'
import { MAX_GRADE } from '../../shared/utils/audience'
import { isTaughtLang, languageOf, type CourseSubject, type TaughtLang } from '../../shared/utils/languages'
import type { WordRow } from '../../shared/utils/word-import'
import type { StepKind } from '../../shared/utils/path'
import { toGenerated, type GeneratedQuestion } from './ai-kit'

/** A language as the model is told of it. */
export const langFull = (lang: TaughtLang) => ({ zh: 'Chinese (Mandarin, simplified characters)', uz: 'Uzbek (Latin script)', pt: 'Portuguese (European)' }[lang] ?? languageOf(lang).name)
/** What a course teaches, in words; any other school subject is known by the course's name. */
export const subjectName = (subject: CourseSubject, course: string) => (isTaughtLang(subject) ? langFull(subject) : subject === 'maths' ? 'school maths' : `the school subject “${course}”`)
/** The course by its name, and the grade it is for. */
const courseLine = (o: { course: string, grade: number | null }) => `Course: ${o.course}.${o.grade ? ` It is for school grade ${o.grade}.` : ''}`
const THREE = '{"uz": "…", "ru": "…", "en": "…"}'

export const COURSE_SYSTEM = `You help a teacher in Uzbekistan build a course in a serious learning app for school students in grades 1–${MAX_GRADE} (about 6–17 years old). The students read Uzbek (Latin script), Russian or English, so every text for them comes in all three, in simple, natural, correct language. In Uzbek write o‘ and g‘ with ‘ and address the student as "siz". Everything must be true, age-appropriate and free of brand names. Answer with JSON only.`

// ---------- Outline ----------

export interface OutlineStep { kind: StepKind, title: Localized, summary: Localized | null }
export interface OutlineUnit { emoji: string, title: Localized, steps: OutlineStep[] }
export interface OutlineAsk { subject: CourseSubject, course: string, grade: number | null, about: string, units: number, lessons: number, review: boolean, test: boolean, have: string[] }

export function outlinePrompt(o: OutlineAsk) {
  return [
    `Plan ${o.units} unit${o.units === 1 ? '' : 's'} of ${o.lessons} lesson${o.lessons === 1 ? '' : 's'} each for a course in ${subjectName(o.subject, o.course)}.`,
    courseLine(o),
    o.about ? `The teacher asks for: ${o.about}` : '',
    o.have.length ? `The course already has these units; continue after them and do not repeat them: ${o.have.join('; ')}.` : '',
    'Go from easy to harder, each lesson building on the ones before it. One lesson takes a child 5–10 minutes and teaches one thing.',
    'A unit has a short title of 1–4 words and one emoji that pictures it. A lesson has a title of 1–6 words, without a number, and a summary: one short sentence saying what the child learns.',
    `Reply as {"units": [{"emoji": "🐾", "title": ${THREE}, "lessons": [{"title": ${THREE}, "summary": ${THREE}}]}]}.`
  ].filter(Boolean).join('\n')
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
/** Uzbek o‘ and g‘ with the right mark: models often type an apostrophe. */
export const uzMarks = (s: string) => s.replace(/([oOgG])['’`ʻ´](?=\p{L}|$|[^\p{L}])/gu, '$1‘').replace(/(?<=\p{L})['`ʼ](?=\p{L})/gu, '’')
/** A three-language text of a reply; null without the Uzbek one. */
export function loc(v: unknown, max: number): Localized | null {
  const o = (typeof v === 'string' ? { uz: v } : v ?? {}) as Record<string, unknown>
  const uz = uzMarks(text(o.uz, max))
  if (!uz) return null
  const ru = text(o.ru, max)
  const en = text(o.en, max)
  return { uz, ...(ru ? { ru } : {}), ...(en ? { en } : {}) }
}
/** The one emoji of a reply, or a stand-in. */
export function emojiOf(v: unknown, fallback: string) {
  const found = typeof v === 'string' ? v.match(/\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/u)?.[0] : undefined
  return found && found.length <= 16 ? found : fallback
}

export const REVIEW_TITLE: Localized = { uz: 'Takrorlash', ru: 'Повторение', en: 'Review' }
export const TEST_TITLE: Localized = { uz: 'Test', ru: 'Тест', en: 'Test' }

/** The planned units, with a review and a test at the end of each when asked for. */
export function toOutline(raw: unknown, o: { units: number, lessons: number, review: boolean, test: boolean }): OutlineUnit[] {
  const units = (raw as { units?: unknown } | null)?.units
  if (!Array.isArray(units)) return []
  return units.slice(0, o.units).flatMap((u) => {
    const r = (u ?? {}) as Record<string, unknown>
    const title = loc(r.title, 80)
    const steps: OutlineStep[] = (Array.isArray(r.lessons) ? r.lessons : []).slice(0, o.lessons).flatMap((l) => {
      const x = (l ?? {}) as Record<string, unknown>
      const name = loc(x.title, 160)
      return name ? [{ kind: 'lesson' as const, title: name, summary: loc(x.summary, 600) }] : []
    })
    if (!title || !steps.length) return []
    if (o.review) steps.push({ kind: 'review', title: REVIEW_TITLE, summary: null })
    if (o.test) steps.push({ kind: 'test', title: TEST_TITLE, summary: null })
    return [{ emoji: emojiOf(r.emoji, '📘'), title, steps }]
  })
}

// ---------- A step's content ----------

export interface StepAsk {
  subject: CourseSubject
  course: string
  grade: number | null
  unit: string
  title: string
  summary: string
  /** Titles of the unit's lessons, in order. */
  unitLessons: string[]
  instructions: string
  lecture: boolean
  exercises: boolean
  /** How many questions to write (problems of a lesson, or a test). */
  questions: number
  /** Questions the step already has. */
  avoid: string[]
}

const QUESTION = '{"type": "single" | "number", "stem": {"uz": "…", "ru": "…", "en": "…"}, "options": {"uz": ["…"], "ru": ["…"], "en": ["…"]}, "answer": "B", "solution": {"uz": "…", "ru": "…", "en": "…"}, "difficulty": 1-5}'
const SKILL_NOTES = 'numbers (reading and comparing numbers up to "max", 10–1000), add and subtract (up to "max", 10–1000), multiply and divide (with "tables", a list of numbers 2–12), fractions (with "dens", a list of up to 5 denominators 2–12)'

/** What a word looks like in a reply: the learners' three languages, the taught one and what it adds. */
function wordShape(lang: TaughtLang) {
  const { articles, reading } = languageOf(lang)
  return `{"uz": "…", "ru": "…", "en": "…"${['uz', 'ru', 'en'].includes(lang) ? '' : `, "${lang}": "…"`}${articles ? `, "article": ${articles.map(a => `"${a}"`).join(' | ')} | null` : ''}${reading ? ', "reading": "…"' : ''}, "emoji": "🍎", "group": "${WORD_GROUPS.join('" | "')}", "part": "${WORD_PARTS.join('" | "')}", "example": {"${lang}": "…"${['uz', 'ru', 'en'].filter(l => l !== lang).map(l => `, "${l}": "…"`).join('')}}}`
}
/** What to keep in mind for the words of a language. */
function wordRule(lang: TaughtLang) {
  const { name, articles, reading } = languageOf(lang)
  return [
    `Give every word in its dictionary form in every language; "${lang}" is the ${langFull(lang)} word. "example" is one short, simple ${name} sentence with the word, and its meaning.`,
    articles ? `"article" is the article a ${name} noun is learnt with (null for other words); do not repeat it in "${lang}".` : '',
    reading ? `"reading" is its ${reading === 'Reading' ? 'full vowelled form or Latin transcription, whichever teachers use' : reading.toLowerCase()}${lang === 'zh' ? ' with tone marks' : ''}.` : ''
  ].filter(Boolean).join(' ')
}
const PICTURED = 'Only things, animals, people, actions, colours or numbers that a child can name from the emoji alone, each with its own emoji.'

interface Part { shape: string, rule: string }
/** The exercises a reply can hold: how each is written, and what it must keep to. */
const PARTS = {
  words: (lang: TaughtLang, n: number): Part => ({
    shape: `"words": [${wordShape(lang)}]`,
    rule: `"words": about ${n} words of the lesson. ${wordRule(lang)} ${PICTURED} Leave out greetings, pronouns and words such as "please", "my" or "name": they belong in sentences. When the lesson has fewer such words, add others that fit its topic.`
  }),
  sentences: (lang: TaughtLang, n: number): Part => ({
    shape: `"sentences": [{"text": "…"${languageOf(lang).reading ? ', "reading": "…"' : ''}, "uz": "…", "ru": "…", "en": "…"}]`,
    rule: `"sentences": about ${n} sentences in ${langFull(lang)} of 3–7 words that use the lesson's words and what earlier lessons taught, with their meaning.${languageOf(lang).reading ? ' "reading" is how the whole sentence is read.' : ''}${languageOf(lang).joined ? ' Put a space between the words of the sentence, even though the language is written without them.' : ''}`
  }),
  games: (): Part => ({
    shape: '"games": [{"skill": "add", "max": 20}]',
    rule: `"games": number practice that deals new numbers every time. When the lesson practises one of these skills, or prepares for it (equal groups prepare for multiply), give 1 or 2: ${SKILL_NOTES}. Leave the list empty only when none fits.`
  }),
  match: (subject: CourseSubject, n: number): Part => ({
    shape: `"match": [{"left": ${THREE}, "right": ${THREE}, "emoji": "🌍" | null}]`,
    rule: `"match": about ${n} pairs that belong together and are worth remembering from the lesson${isTaughtLang(subject) ? `, such as a question and its answer, a word and its opposite, or two halves of a phrase. Both cards are in ${langFull(subject)}, with the same text under "uz", "ru" and "en". Never pair a word with its own translation or picture: word exercises do that` : ', such as a term and its meaning, a cause and its effect, a date and an event'}. A card has 1–6 words. Every card fits exactly one other card, and no card gives the answer away by repeating its partner's words. Cards are words, never emoji. "emoji" pictures the left card, or is null.`
  }),
  groups: (subject: CourseSubject): Part => ({
    shape: `"groups": [{"name": ${THREE}, "items": [${THREE}]}]`,
    rule: `"groups": two or three groups the lesson teaches children to tell apart, each with 4–6 things of 1–4 words that belong to it and to no other group${isTaughtLang(subject) ? `; things in ${langFull(subject)} have the same text in all three languages` : ''}. Leave the list empty when the lesson has nothing to sort.`
  })
}
/** Asks for exercises of a lesson only, of the kinds the teacher chose. */
export function exercisesPrompt(o: Pick<StepAsk, 'subject' | 'course' | 'grade' | 'unit' | 'title' | 'summary' | 'unitLessons'> & { kinds: ExerciseKind[], about: string }) {
  const lang = isTaughtLang(o.subject) ? o.subject : null
  const parts = o.kinds.flatMap((k): Part[] => (k === 'words' ? (lang ? [PARTS.words(lang, 8)] : []) : k === 'sentences' ? (lang ? [PARTS.sentences(lang, 6)] : []) : k === 'games' ? [PARTS.games()] : [PARTS[k](o.subject, 8)]))
  return [
    `Write exercises for the lesson "${o.title}" of the unit "${o.unit}" of a course in ${subjectName(o.subject, o.course)}.`,
    courseLine(o),
    o.summary ? `What it teaches: ${o.summary}` : '',
    o.unitLessons.length ? `The unit's lessons in order: ${o.unitLessons.join('; ')}.` : '',
    o.about ? `Write them from this text or topic of the teacher:\n${o.about}` : '',
    '',
    ...parts.map(p => p.rule),
    '',
    `Reply as {${parts.map(p => p.shape).join(', ')}}.`
  ].filter((l, i, a) => l || a[i - 1]).join('\n')
}

/** Asks for one step's lecture, practice and questions in a single reply. */
export function stepPrompt(o: StepAsk) {
  const lang = isTaughtLang(o.subject) ? o.subject : null
  const shape: string[] = []
  const rules: string[] = []
  const add = (...parts: Part[]) => parts.forEach((p) => {
    shape.push(p.shape)
    rules.push(p.rule)
  })
  if (o.lecture) {
    shape.push(`"lecture": ${THREE}`)
    rules.push(`"lecture": the explanation a child reads before practising: 60–160 words in each language, short paragraphs separated by an empty line, **bold** for the key idea, one or two worked examples.${lang ? ` Explain in the child's language; give the ${langFull(lang)} examples with their meaning${languageOf(lang).reading ? ` and ${languageOf(lang).reading!.toLowerCase()}` : ''}.` : ' Formulas as $…$ (KaTeX).'}`)
  }
  if (o.exercises && lang) {
    add(PARTS.words(lang, 8), PARTS.sentences(lang, 5))
  } else if (o.exercises && o.subject === 'maths') {
    add(PARTS.games())
  } else if (o.exercises) {
    add(PARTS.match(o.subject, 8), PARTS.groups(o.subject))
  }
  if (o.questions) {
    shape.push(`"questions": [${QUESTION}]`)
    rules.push(`"questions": ${o.questions} questions with one correct, checkable answer each, from easy to harder. ${lang ? 'All of type "single" with 4 options; ask about meaning, form and use; keep the' : 'Mix "single" with 4 options and "number", whose answer is one number and which has no options; write formulas as $…$; wrong options are mistakes children really make. Keep the'} options the same in every language unless they are words of that language, always in the same order. No pictures.`)
    if (o.avoid.length) rules.push(`Do not repeat these questions:\n${o.avoid.map(a => `- ${a}`).join('\n')}`)
  }
  return [
    o.questions && !o.lecture && !o.exercises && o.unitLessons.length
      ? `Write for the unit "${o.unit}" of a course in ${subjectName(o.subject, o.course)}; it covers: ${o.unitLessons.join('; ')}.`
      : `Write the lesson "${o.title}" of the unit "${o.unit}" of a course in ${subjectName(o.subject, o.course)}.`,
    courseLine(o),
    o.summary ? `What it teaches: ${o.summary}` : '',
    o.unitLessons.length && (o.lecture || o.exercises) ? `The unit's lessons in order: ${o.unitLessons.join('; ')}.` : '',
    o.instructions ? `The teacher adds: ${o.instructions}` : '',
    '',
    ...rules,
    '',
    `Reply as {${shape.join(', ')}}.`
  ].filter((l, i, a) => l || a[i - 1]).join('\n')
}

/** A lecture's text in three languages (line breaks kept). */
export function toLecture(raw: unknown): Localized | null {
  const o = (raw ?? {}) as Record<string, unknown>
  const one = (v: unknown) => (typeof v === 'string' ? v.replace(/\r/g, '').replace(/^#+\s*(.+)$/gm, '**$1**').replace(/\n{3,}/g, '\n\n').trim().slice(0, 8000) : '')
  const uz = uzMarks(one(o.uz))
  if (uz.length < 20) return null
  const ru = one(o.ru)
  const en = one(o.en)
  return { uz, ...(ru ? { ru } : {}), ...(en ? { en } : {}) }
}

/** A title as a part of an address: "Ingliz tili (A1)" → "ingliz-tili-a1". */
export const slugify = (s: string) => s.toLowerCase().replace(/[‘’'`ʻ]/g, '').normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50)
export const wordKey = (en: string) => en.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)

/** A word without the article a language puts before it, and that article: "der Hund" → "Hund", "der". */
export function splitArticle(form: string, lang: TaughtLang): { form: string, article?: string } {
  const plain = form.replace(/['`]/g, '’')
  for (const a of languageOf(lang).articles ?? []) {
    const lead = a.endsWith('’') ? a : `${a} `
    if (plain.toLowerCase().startsWith(lead) && plain.length > lead.length) return { form: form.slice(lead.length).trim(), article: a }
  }
  return { form }
}

/** The usable words of a reply, one per key. */
export function toWords(raw: unknown, lang: TaughtLang, max = 12): Word[] {
  const out = new Map<string, Word>()
  for (const w of Array.isArray(raw) ? raw.slice(0, max) : []) {
    const r = (w ?? {}) as Record<string, unknown>
    const taught = splitArticle(text(r[lang], 60), lang)
    const forms: WordForms = { uz: uzMarks(text(r.uz, 60)), ru: text(r.ru, 60), en: text(r.en, 60), [lang]: lang === 'uz' ? uzMarks(taught.form) : taught.form }
    const key = wordKey(forms.en)
    const emoji = emojiOf(r.emoji, '')
    if (!key || !forms.uz || !forms.ru || !taught.form || !emoji || out.has(key)) continue
    const { articles, reading } = languageOf(lang)
    const article = articles?.find(a => a === text(r.article, 10).replace(/['`]/g, '’')) ?? taught.article
    const read = reading ? text(r.reading, 80) : ''
    const note = { ...(article ? { article } : {}), ...(read ? { reading: read } : {}) }
    const said = (r.example ?? {}) as Record<string, unknown>
    const example = Object.fromEntries([lang, 'uz', 'ru', 'en'].map(l => [l, l === 'uz' ? uzMarks(text(said[l], 200)) : text(said[l], 200)]).filter(([, t]) => t)) as Partial<WordForms>
    const extra = { ...(WORD_PARTS.find(p => p === r.part) ? { part: r.part as WordPart } : {}), ...(example[lang] ? { example } : {}) }
    out.set(key, { ...extra, key, category: (WORD_GROUPS as readonly unknown[]).includes(r.group) ? r.group as string : 'other', emoji, forms, notes: Object.keys(note).length ? { [lang]: note } : {} })
  }
  return [...out.values()]
}

/** Asks for the rest of each word: its other languages, picture and group. */
export function fillPrompt(rows: WordRow[], lang: TaughtLang) {
  return [
    `Fill in these ${langFull(lang)} words for a picture dictionary, one entry for each, in the same order. What the teacher already wrote stays as it is.`,
    JSON.stringify(rows),
    `Correct a clear spelling mistake. ${wordRule(lang)} Choose the one emoji that pictures a word best, a different one for each word.`,
    `Reply as {"words": [${wordShape(lang)}]}.`
  ].join('\n')
}
/** Asks for new words on a topic. */
export function newWordsPrompt(o: { lang: TaughtLang, about: string, count: number, have: string[] }) {
  return [
    `Choose ${o.count} ${langFull(o.lang)} words for a picture dictionary for school children on this topic or from this text: ${o.about}`,
    `${wordRule(o.lang)} ${PICTURED} Choose words children learn first and use most.`,
    o.have.length ? `Leave out these, which are there already: ${o.have.join(', ')}.` : '',
    `Reply as {"words": [${wordShape(o.lang)}]}.`
  ].filter(Boolean).join('\n')
}

/** The usable sentences of a reply as an exercise. */
export function toSentences(raw: unknown): Activity | null {
  const items = (Array.isArray(raw) ? raw.slice(0, 10) : []).flatMap((s) => {
    const r = (s ?? {}) as Record<string, unknown>
    const t = text(r.text, 120)
    const meaning = loc(r, 160)
    const reading = text(r.reading, 160)
    return meaning && t.includes(' ') ? [{ text: t, ...(reading ? { sub: reading } : {}), meaning }] : []
  })
  return items.length ? { type: 'sentences', items } : null
}

/** The usable pairs of a reply: every card is there once, so each has one match. */
export function toMatch(raw: unknown): Activity | null {
  const seen = new Set<string>()
  const items = (Array.isArray(raw) ? raw.slice(0, 16) : []).flatMap((p) => {
    const r = (p ?? {}) as Record<string, unknown>
    const left = loc(r.left, 60)
    const right = loc(r.right, 80)
    if (!left || !right) return []
    // A picture instead of words, or a word with itself in some language, teaches nothing.
    if ((['uz', 'ru', 'en'] as const).some(l => !/[\p{L}\p{N}]/u.test(right[l] || right.uz) || !/[\p{L}\p{N}]/u.test(left[l] || left.uz) || (left[l] || left.uz).toLowerCase() === (right[l] || right.uz).toLowerCase())) return []
    const keys = [`l:${left.uz.toLowerCase()}`, `r:${right.uz.toLowerCase()}`]
    if (keys.some(k => seen.has(k))) return []
    keys.forEach(k => seen.add(k))
    const emoji = emojiOf(r.emoji, '')
    return [{ left, right, ...(emoji ? { emoji } : {}) }]
  })
  return items.length >= 2 ? { type: 'match', items } : null
}
/** The usable groups of a reply: what stands in two of them is left out of both. */
export function toGroups(raw: unknown): Activity | null {
  const groups = (Array.isArray(raw) ? raw.slice(0, 3) : []).flatMap((g) => {
    const r = (g ?? {}) as Record<string, unknown>
    const name = loc(r.name, 40)
    const items = (Array.isArray(r.items) ? r.items.slice(0, 8) : []).flatMap(i => loc(i, 60) ?? [])
    return name ? [{ name, items }] : []
  })
  const count = new Map<string, number>()
  for (const i of groups.flatMap(g => g.items)) count.set(i.uz.toLowerCase(), (count.get(i.uz.toLowerCase()) ?? 0) + 1)
  const clean = groups.map(g => ({ ...g, items: g.items.filter(i => count.get(i.uz.toLowerCase()) === 1) })).filter(g => g.items.length >= 2)
  return clean.length >= 2 ? { type: 'groups', groups: clean } : null
}

/** The usable number practice of a reply. */
export function toGames(raw: unknown): Activity[] {
  const ints = (v: unknown, n: number) => [...new Set((Array.isArray(v) ? v : []).filter((x): x is number => Number.isInteger(x) && x >= 2 && x <= 12))].slice(0, n)
  return (Array.isArray(raw) ? raw.slice(0, 2) : []).flatMap((g): Activity[] => {
    const r = (g ?? {}) as Record<string, unknown>
    const skill = MATHS_SKILLS.find(s => s === r.skill) as MathsSkill | undefined
    if (!skill) return []
    const base = { type: 'maths' as const, skill, games: SKILL_GAMES[skill] }
    if (skill === 'multiply' || skill === 'divide') {
      const tables = ints(r.tables, 11)
      return tables.length ? [{ ...base, tables }] : []
    }
    if (skill === 'fractions') {
      const dens = ints(r.dens, 5)
      return dens.length ? [{ ...base, dens }] : []
    }
    return typeof r.max === 'number' && Number.isFinite(r.max) ? [{ ...base, max: Math.min(1000, Math.max(10, Math.round(r.max))) }] : []
  })
}

export interface DraftQuestion extends GeneratedQuestion { type: 'single' | 'number', content: QuestionContent }
/** One question in three languages, or the reason it cannot be used. */
export function toQuestion(raw: unknown): DraftQuestion | string {
  const r = (raw ?? {}) as Record<string, unknown>
  const type = r.type === 'number' ? 'number' : 'single'
  const pick = (v: unknown, l: 'uz' | 'ru' | 'en') => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>)[l] : l === 'uz' || Array.isArray(v) ? v : undefined)
  const g = toGenerated({ ...r, stem: pick(r.stem, 'uz'), options: pick(r.options, 'uz'), solution: pick(r.solution, 'uz') }, type, 2)
  if (typeof g === 'string') return g
  const uz: QuestionText = { stem: uzMarks(g.stem), ...(g.options ? { options: g.options.map(uzMarks) } : {}), ...(g.solution ? { solution: uzMarks(g.solution) } : {}) }
  const content = { uz } as QuestionContent
  for (const l of ['ru', 'en'] as const) {
    const t = toGenerated({ ...r, stem: pick(r.stem, l), options: pick(r.options, l), solution: pick(r.solution, l) }, type, 2)
    // A language that came back broken is left out; children then see the Uzbek text.
    if (typeof t !== 'string' && t.options?.length === g.options?.length) content[l] = { stem: t.stem, ...(t.options ? { options: t.options } : {}), ...(t.solution ? { solution: t.solution } : {}) }
  }
  return questionProblem(type, content, g.answer) ?? { ...g, type, content }
}

/**
 * The options of a single choice question in another order, in every language alike: models like to
 * put the right one second. Numbers keep their order, and so does a question whose solution names a letter.
 */
export function shuffled(q: DraftQuestion, rand: () => number): DraftQuestion {
  const options = q.content.uz.options
  if (q.type !== 'single' || !options || q.answer.kind !== 'choice') return q
  if (options.every(o => /^[\d\s$.,/−–-]+$/.test(o)) || /(^|[\s(“"])[A-F]([\s).,:”"]|$)/.test(q.content.uz.solution ?? '')) return q
  const order = options.map((_, i) => ({ i, r: rand() })).sort((a, b) => a.r - b.r).map(x => x.i)
  const content = Object.fromEntries(Object.entries(q.content).map(([l, t]) => [l, t?.options ? { ...t, options: order.map(i => t.options![i]!) } : t])) as unknown as QuestionContent
  const answer = { kind: 'choice' as const, value: 'ABCDEF'[order.indexOf('ABCDEF'.indexOf(q.answer.value))]! }
  return { ...q, content, answer, options: content.uz.options }
}
