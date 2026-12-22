/**
 * Pure helpers around the course generator, free of Nuxt so tests can import them: what the model is
 * asked for, and turning its reply into an outline, words, games and questions the builder can store.
 * Anything the model gets wrong is left out here, never guessed.
 */
import type { Localized, QuestionContent, QuestionText } from '../../shared/utils/bank'
import { questionProblem } from '../../shared/utils/bank'
import type { Activity, CourseSubject, MathsSkill, TaughtLang, Word, WordForms } from '../../shared/utils/rounds'
import { isTaughtLang, MATHS_SKILLS, SKILL_GAMES, WORD_GROUPS } from '../../shared/utils/rounds'
import type { StepKind } from '../../shared/utils/path'
import { toGenerated, type GeneratedQuestion } from './ai-kit'

const SUBJECTS: Record<CourseSubject, string> = { maths: 'school maths', en: 'English', de: 'German', zh: 'Chinese (Mandarin, simplified characters)', exam: 'preparation for the entrance exams of Uzbek specialised schools (maths and logic)' }
const THREE = '{"uz": "…", "ru": "…", "en": "…"}'

export const COURSE_SYSTEM = 'You help a teacher in Uzbekistan build a course in a playful learning app for school children. The children read Uzbek (Latin script), Russian or English, so every text for them comes in all three, in simple, natural, correct language. In Uzbek write o‘ and g‘ with ‘ and address the child as "sen". Everything must be true, age-appropriate and free of brand names. Answer with JSON only.'

// ---------- Outline ----------

export interface OutlineStep { kind: StepKind, title: Localized, summary: Localized | null }
export interface OutlineUnit { emoji: string, title: Localized, steps: OutlineStep[] }
export interface OutlineAsk { subject: CourseSubject, course: string, level: string, about: string, units: number, lessons: number, review: boolean, test: boolean, have: string[] }

export function outlinePrompt(o: OutlineAsk) {
  return [
    `Plan ${o.units} unit${o.units === 1 ? '' : 's'} of ${o.lessons} lesson${o.lessons === 1 ? '' : 's'} each for a course in ${SUBJECTS[o.subject]}.`,
    `Course: ${o.course}. Level: ${o.level}.`,
    o.about ? `The teacher asks for: ${o.about}` : '',
    o.have.length ? `The level already has these units; continue after them and do not repeat them: ${o.have.join('; ')}.` : '',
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
  level: string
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

/** Asks for one step's lecture, games and questions in a single reply. */
export function stepPrompt(o: StepAsk) {
  const lang = isTaughtLang(o.subject) ? o.subject : null
  const shape: string[] = []
  const rules: string[] = []
  if (o.lecture) {
    shape.push(`"lecture": ${THREE}`)
    rules.push(`"lecture": the explanation a child reads before practising: 60–160 words in each language, short paragraphs separated by an empty line, **bold** for the key idea, one or two worked examples.${lang ? ` Explain in the child's language; give the ${SUBJECTS[lang]} examples with their meaning${lang === 'zh' ? ' and pinyin' : ''}.` : ' Maths as $…$ (KaTeX).'}`)
  }
  if (o.exercises && lang) {
    shape.push(`"words": [{"en": "apple", "de": "Apfel", "article": "der" | "die" | "das" | null, "zh": "苹果", "pinyin": "píngguǒ", "uz": "olma", "ru": "яблоко", "emoji": "🍎", "group": "${WORD_GROUPS.join('" | "')}"}]`)
    shape.push(`"sentences": [{"text": "…"${lang === 'zh' ? ', "pinyin": "…"' : ''}, "uz": "…", "ru": "…", "en": "…"}]`)
    rules.push('"words": 6–10 words of the lesson in every language, in their dictionary form ("article" only for German nouns, without repeating it in "de"). Only things, animals, people, actions, colours or numbers that a child can name from the emoji alone, each with its own emoji. Leave out greetings, pronouns and words such as "please", "my" or "name": they belong in the sentences. When the lesson has fewer such words, add others that fit its topic.')
    rules.push(`"sentences": 4–6 sentences in ${SUBJECTS[lang]} of 3–7 words that use the lesson's words and what earlier lessons taught, with their meaning.${lang === 'zh' ? ' Put a space between the words of the Chinese sentence.' : ''}`)
  } else if (o.exercises) {
    shape.push('"games": [{"skill": "add", "max": 20}]')
    rules.push(`"games": number games that deal new numbers every time. When the lesson practises one of these skills, or prepares for it (equal groups prepare for multiply), give 1 or 2: ${SKILL_NOTES}. Leave the list empty only when none fits.`)
  }
  if (o.questions) {
    shape.push(`"questions": [${QUESTION}]`)
    rules.push(`"questions": ${o.questions} questions with one correct, checkable answer each, from easy to harder. ${lang ? 'All of type "single" with 4 options; ask about meaning, form and use; keep the' : 'Mix "single" with 4 options and "number", whose answer is one number and which has no options; write maths as $…$; wrong options are mistakes children really make. Keep the'} options the same in every language unless they are words of that language, always in the same order. No pictures.`)
    if (o.avoid.length) rules.push(`Do not repeat these questions:\n${o.avoid.map(a => `- ${a}`).join('\n')}`)
  }
  return [
    o.questions && !o.lecture && !o.exercises && o.unitLessons.length
      ? `Write for the unit "${o.unit}" of a course in ${SUBJECTS[o.subject]}; it covers: ${o.unitLessons.join('; ')}.`
      : `Write the lesson "${o.title}" of the unit "${o.unit}" of a course in ${SUBJECTS[o.subject]}.`,
    `Course: ${o.course}. Level: ${o.level}.`,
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

export const wordKey = (en: string) => en.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)

/** The usable words of a reply, one per key. */
export function toWords(raw: unknown, lang: TaughtLang, max = 12): Word[] {
  const out = new Map<string, Word>()
  for (const w of Array.isArray(raw) ? raw.slice(0, max) : []) {
    const r = (w ?? {}) as Record<string, unknown>
    const forms: WordForms = { uz: uzMarks(text(r.uz, 60)), ru: text(r.ru, 60), en: text(r.en, 60), de: text(r.de, 60).replace(/^(der|die|das)\s+/i, ''), zh: text(r.zh, 30) }
    const key = wordKey(forms.en)
    const emoji = emojiOf(r.emoji, '')
    if (!key || !forms.uz || !forms.ru || !forms[lang] || !emoji || out.has(key)) continue
    const article = ['der', 'die', 'das'].find(a => a === r.article) as Word['article'] | undefined
    out.set(key, { key, category: (WORD_GROUPS as readonly unknown[]).includes(r.group) ? r.group as string : 'other', emoji, forms, article: (forms.de && article) || null, pinyin: (forms.zh && text(r.pinyin, 60)) || null })
  }
  return [...out.values()]
}

/** A pasted list of words, one per line: the word itself, without its article or a translation after a dash or tab. */
export function listedWords(list: string): string[] {
  const seen = new Set<string>()
  return list.split(/[\n;]+/).map(l => l.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, '').split(/\t|\s[-–—=:]\s?|[=:]/)[0]!.replace(/^(der|die|das|the|an?)\s+(?=\S)/i, '').trim().slice(0, 60))
    .filter(w => w && !seen.has(w.toLowerCase()) && !!seen.add(w.toLowerCase()))
}

/** Asks for the rest of each word: its other languages, picture and group. */
export function wordsPrompt(words: string[], lang: TaughtLang) {
  return [
    `Fill in these ${SUBJECTS[lang]} words for a picture dictionary, one entry for each, in the same order: ${words.join('; ')}.`,
    'Correct a clear spelling mistake. Give every word in its dictionary form in every language ("article" only for German nouns, without repeating it in "de"), with one emoji that pictures it best and a different one for each word.',
    `Reply as {"words": [{"en": "apple", "de": "Apfel", "article": "der" | "die" | "das" | null, "zh": "苹果", "pinyin": "píngguǒ", "uz": "olma", "ru": "яблоко", "emoji": "🍎", "group": "${WORD_GROUPS.join('" | "')}"}]}.`
  ].join('\n')
}

/** The usable sentences of a reply as an exercise. */
export function toSentences(raw: unknown): Activity | null {
  const items = (Array.isArray(raw) ? raw.slice(0, 10) : []).flatMap((s) => {
    const r = (s ?? {}) as Record<string, unknown>
    const t = text(r.text, 120)
    const meaning = loc(r, 160)
    const pinyin = text(r.pinyin, 160)
    return meaning && t.includes(' ') ? [{ text: t, ...(pinyin ? { sub: pinyin } : {}), meaning }] : []
  })
  return items.length ? { type: 'sentences', items } : null
}

/** The usable number games of a reply. */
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
