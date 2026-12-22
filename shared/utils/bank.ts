/**
 * The question bank's shapes and the rules that use them: what a student may see of a question,
 * how a test is scored, how mastery, streaks and XP move.
 * Pure functions, shared by the server (the judge) and the pages; covered by tests/bank.test.ts.
 */
import { checkAnswer, markParts, parseNumber, sameExpression, type AnswerKey, type Given } from './math-check'

export type Lang = 'uz' | 'ru' | 'en'
export const LANGS: Lang[] = ['uz', 'ru', 'en']
export type Localized = { uz: string, ru?: string, en?: string }

/** Why a student reports a question. */
export const REPORT_REASONS = ['wrong_answer', 'unclear', 'typo', 'no_picture', 'other'] as const
export type ReportReason = typeof REPORT_REASONS[number]

export type QuestionType = 'single' | 'multi' | 'true_false' | 'blanks' | 'text' | 'number' | 'expression' | 'two_part' | 'matching' | 'order' | 'essay'
export const QUESTION_TYPES: QuestionType[] = ['single', 'multi', 'true_false', 'blanks', 'text', 'number', 'expression', 'two_part', 'matching', 'order', 'essay']
/** Types a contest or topic practice may ask: marked at once, and with nothing to mix. */
export const QUICK_TYPES: QuestionType[] = QUESTION_TYPES.filter(t => t !== 'order' && t !== 'essay')
/** The longest written answer, in characters. */
export const ESSAY_CHARS = 6000

/** A blank in a `blanks` question's stem: {{1}}, {{2}}, … */
export const BLANK_RE = /\{\{(\d+)\}\}/g
export const blanksOf = (stem: string) => [...new Set([...stem.matchAll(BLANK_RE)].map(m => m[1]!))]

/** A question's text in one language. Maths is written as $…$ (KaTeX). */
export interface QuestionText {
  /** The question. In `blanks`, {{1}}, {{2}} … mark the boxes to fill in. */
  stem: string
  /** single and multi: the options A–F (multi: up to 8, A–H). */
  options?: string[]
  /** A picture: inline SVG (made by the bank's generators) or an image path such as /img/… */
  figure?: string
  /** A reading text the question is about, shown once above the questions that share it. */
  passage?: string
  passageTitle?: string
  /** A recording to listen to (English listening), an uploaded /media/… path. */
  audio?: string
  /** blanks: an on-screen key set, e.g. ['I', 'V', 'X'] for Roman numerals. */
  keys?: string[]
  /** single and multi: options in one column (long text) or two (short); by length when absent. */
  cols?: 1 | 2
  /** two_part: the parts, usually (a) and (b). */
  parts?: { key: string, label: string }[]
  /** matching: numbered items on the left, lettered answers on the right. */
  left?: string[]
  right?: string[]
  /** order: the things in their right order; learners get them mixed. */
  items?: string[]
  /** number: what is counted, shown after the box ("kg", "so‘m"). */
  unit?: string
  solution?: string
}
export type QuestionContent = { uz: QuestionText, ru?: QuestionText, en?: QuestionText }

export type Subject = 'maths' | 'thinking' | 'english'
export const SUBJECTS: Subject[] = ['maths', 'thinking', 'english']

/** The two answers of a true-or-false question. */
export const TRUTH: Record<Lang, { T: string, F: string }> = { uz: { T: 'To‘g‘ri', F: 'Noto‘g‘ri' }, ru: { T: 'Верно', F: 'Неверно' }, en: { T: 'True', F: 'False' } }

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

export const pickLang = <T>(v: { uz: T, ru?: T, en?: T }, lang: string): T =>
  (v as Record<string, T | undefined>)[lang] ?? v.uz

/** What the student sees: the text in their language, never the answer or the solution. */
/** A finished test's score: marks earned out of the marks there were, and as a percentage. */
export interface AttemptScore { raw: number, max: number, scaled: number }

export interface PublicQuestion {
  id: number
  type: QuestionType
  topicId: number
  stem: string
  options?: string[]
  figure?: string
  passage?: string
  passageTitle?: string
  audio?: string
  keys?: string[]
  /** blanks: the blank names in the order they appear. */
  blanks?: string[]
  cols?: 1 | 2
  parts?: { key: string, label: string }[]
  left?: string[]
  right?: string[]
  /** order: the things to put in order, lettered as they stand. */
  items?: string[]
  unit?: string
  /** essay: how many words to write. */
  words?: { min: number | null, max: number | null }
}

export function toPublic(q: { id: number, type: QuestionType, topicId: number, content: QuestionContent, answer?: AnswerKey }, lang: string): PublicQuestion {
  const t = pickLang(q.content, lang)
  const out: PublicQuestion = { id: q.id, type: q.type, topicId: q.topicId, stem: t.stem }
  // Pictures and passages are shared by every language unless one has its own.
  const figure = t.figure ?? q.content.uz.figure
  const passage = t.passage ?? q.content.uz.passage
  if (figure) out.figure = figure
  const audio = t.audio ?? q.content.uz.audio
  if (audio) out.audio = audio
  if (passage) {
    out.passage = passage
    out.passageTitle = t.passageTitle ?? q.content.uz.passageTitle
  }
  if (q.type === 'single' || q.type === 'multi') {
    out.options = t.options ?? []
    const cols = t.cols ?? q.content.uz.cols
    if (cols) out.cols = cols
  }
  if (q.type === 'blanks') {
    out.blanks = blanksOf(t.stem)
    const keys = t.keys ?? q.content.uz.keys
    if (keys?.length) out.keys = keys
  }
  if (q.type === 'two_part') out.parts = t.parts ?? [{ key: 'a', label: 'a' }, { key: 'b', label: 'b' }]
  if (q.type === 'matching') {
    out.left = t.left ?? []
    out.right = t.right ?? []
  }
  if (q.type === 'order') out.items = t.items ?? q.content.uz.items ?? []
  if (q.type === 'number') {
    const unit = t.unit ?? q.content.uz.unit
    if (unit) out.unit = unit
  }
  if (q.type === 'essay' && q.answer?.kind === 'essay') out.words = { min: q.answer.min ?? null, max: q.answer.max ?? null }
  return out
}

/** The answer key written out for a result screen: "B", "7/8", "a) 3; b) 2x+1", "1–B, 2–A". */
export function describeAnswer(key: AnswerKey, type: QuestionType, text?: QuestionText, lang: Lang = 'uz'): string {
  switch (key.kind) {
    case 'choice': {
      if (type === 'true_false') return TRUTH[lang][key.value === 'T' ? 'T' : 'F']
      const i = LETTERS.indexOf(key.value.toUpperCase())
      const opt = text?.options?.[i]
      return opt ? `${key.value}) ${opt}` : key.value
    }
    case 'parts':
      return Object.entries(key.value)
        .map(([k, v]) => type === 'matching' ? `${k}–${describeAnswer(v, 'single')}` : type === 'blanks' ? `(${k}) ${describeAnswer(v, 'number')}` : `${k}) ${describeAnswer(v, 'number')}`)
        .join(type === 'matching' ? ', ' : '; ')
    case 'choices':
      return [...key.value].sort().join(', ')
    case 'order':
      return inOrder(key.value, text)
    case 'number':
      return text?.unit ? `${key.value} ${text.unit}` : key.value
    // Written work has no one right answer.
    case 'essay':
      return ''
    default:
      return key.value
  }
}

const inOrder = (letters: string[], text?: QuestionText) => letters.map(l => text?.items?.[LETTERS.indexOf(l)] ?? l).join(' → ')

/** The student's answer written out the same way. */
export function describeGiven(given: Given | null | undefined, type: QuestionType, text?: QuestionText, lang: Lang = 'uz'): string {
  if (given === null || given === undefined || given === '') return '—'
  if (typeof given === 'string') return type === 'true_false' ? TRUTH[lang][given === 'T' ? 'T' : 'F'] : given
  if (Array.isArray(given)) return type === 'order' ? inOrder(given, text) : given.join(', ')
  const entries = Object.entries(given).filter(([, v]) => v !== '' && v !== undefined)
  if (!entries.length) return '—'
  return entries.map(([k, v]) => type === 'matching' ? `${k}–${v}` : type === 'blanks' ? `(${k}) ${v}` : `${k}) ${v}`).join(type === 'matching' ? ', ' : '; ')
}

/** Is an answer empty (nothing chosen or typed)? */
export function isBlank(given: Given | null | undefined): boolean {
  if (given === null || given === undefined) return true
  if (typeof given === 'string') return given.trim() === ''
  if (Array.isArray(given)) return given.length === 0
  return Object.values(given).every(v => (Array.isArray(v) ? v.length === 0 : String(v ?? '').trim() === ''))
}

/** The share of the marks an answer earns: 0 or 1, or the part right for two-part, matching and order. Written work waits for a teacher or AI. */
export function markAnswer(key: AnswerKey, given: Given | null | undefined): { correct: boolean, share: number, parts?: Record<string, boolean>, waiting?: true } {
  if (isBlank(given)) return { correct: false, share: 0 }
  if (key.kind === 'essay') return { correct: false, share: 0, waiting: true }
  if (key.kind === 'order') {
    const at = Array.isArray(given) ? given : []
    const right = key.value.filter((v, i) => at[i] === v).length
    return { correct: right === key.value.length && at.length === right, share: key.value.length ? right / key.value.length : 0 }
  }
  if (key.kind === 'parts') {
    const parts = markParts(key, given as Given)
    const values = Object.values(parts)
    const right = values.filter(Boolean).length
    return { correct: right === values.length && values.length > 0, share: values.length ? right / values.length : 0, parts }
  }
  const ok = checkAnswer(key, given)
  return { correct: ok, share: ok ? 1 : 0 }
}

/** A test's score from the share of each question earned: one mark a question. */
export function scoreTest(shares: number[]): AttemptScore {
  const raw = Math.round(shares.reduce((n, x) => n + Math.max(0, Math.min(1, x)), 0) * 10) / 10
  return { raw, max: shares.length, scaled: shares.length ? Math.round((raw / shares.length) * 100) : 0 }
}

/** Mastery moves toward the latest result; harder questions move it further. 0–1. */
export function nextMastery(level: number, share: number, difficulty: number): number {
  const k = 0.12 + 0.03 * (Math.min(5, Math.max(1, difficulty)) - 1)
  const v = level + k * (share - level)
  return Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000
}

/** The calendar day in Tashkent (UTC+5, no daylight saving), as yyyy-mm-dd. */
export function tashkentDay(at: Date = new Date()): string {
  return new Date(at.getTime() + 5 * 3600_000).toISOString().slice(0, 10)
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** The streak after activity today: kept if already counted, +1 after yesterday, else a fresh 1. */
export function nextStreak(lastDay: string | null, today: string, streak: number): number {
  if (lastDay === today) return Math.max(1, streak)
  if (lastDay && addDays(lastDay, 1) === today) return streak + 1
  return 1
}

/** The streak as it stands today: it ends when a whole day was missed. */
export function currentStreak(lastDay: string | null, today: string, streak: number): number {
  if (!lastDay) return 0
  return lastDay === today || addDays(lastDay, 1) === today ? streak : 0
}

export const XP = {
  /** Per practice answer, times the share right. */
  answer: 10,
  /** Finishing a practice session. */
  session: 20,
  /** Finishing a test, plus one per mark. */
  test: 50
}

/** What is wrong with a question before it is saved, or null. Used by the editor and the server. */
export function questionProblem(type: QuestionType, content: QuestionContent, answer: AnswerKey): string | null {
  const t = content.uz
  if (!t?.stem?.trim()) return 'The question needs text in Uzbek.'
  const others = LANGS.filter(l => l !== 'uz' && content[l]).map(l => content[l]!)
  switch (type) {
    case 'single': {
      const n = t.options?.length ?? 0
      if (n < 2 || n > 6 || t.options!.some(o => !o.trim())) return 'Give 2–6 options, none empty.'
      if (new Set(t.options).size !== n) return 'Two options are the same.'
      if (answer.kind !== 'choice' || !LETTERS.slice(0, n).includes(answer.value)) return 'Pick the right option.'
      if (others.some(o => o.options && o.options.length !== n)) return 'Every language needs the same number of options.'
      return null
    }
    case 'multi': {
      const n = t.options?.length ?? 0
      if (n < 3 || n > 8 || t.options!.some(o => !o.trim())) return 'Give 3–8 options, none empty.'
      if (new Set(t.options).size !== n) return 'Two options are the same.'
      if (answer.kind !== 'choices' || !answer.value.length || answer.value.some(v => !LETTERS.slice(0, n).includes(v))) return 'Tick at least one right option.'
      if (others.some(o => o.options && o.options.length !== n)) return 'Every language needs the same number of options.'
      return null
    }
    case 'blanks': {
      const names = blanksOf(t.stem)
      if (!names.length) return 'Mark the blanks in the text as {{1}}, {{2}} …'
      if (answer.kind !== 'parts') return 'Give an answer for each blank.'
      for (const k of names) {
        const a = answer.value[k]
        if (!a || !(a.kind === 'text' ? a.value.trim() : a.kind === 'number' ? parseNumber(a.value) !== null : false)) return `Blank ${k} needs a number or a word.`
      }
      if (others.some(o => blanksOf(o.stem).join() !== names.join())) return 'Every language needs the same blanks.'
      return null
    }
    case 'number':
      if (answer.kind !== 'number' || parseNumber(answer.value) === null) return 'The answer must be a number such as 4, -2,5 or 7/8.'
      return null
    case 'expression':
      if (answer.kind !== 'expression' || !sameExpression(answer.value, answer.value)) return 'The answer must be an expression such as 2x+3 or x^2-1.'
      return null
    case 'two_part': {
      const keys = (t.parts ?? []).map(p => p.key)
      if (keys.length < 2 || t.parts!.some(p => !p.label.trim())) return 'Give at least two parts, each with text.'
      if (answer.kind !== 'parts') return 'Give an answer for each part.'
      for (const k of keys) {
        const a = answer.value[k]
        if (!a || (a.kind === 'number' ? parseNumber(a.value) === null : a.kind === 'expression' ? !sameExpression(a.value, a.value) : true)) return `Part ${k}: the answer must be a number or an expression.`
      }
      return null
    }
    case 'matching': {
      const left = t.left?.length ?? 0
      const right = t.right?.length ?? 0
      if (left < 2 || right < left) return 'Give at least two items and at least as many answers.'
      if (t.left!.some(x => !x.trim()) || t.right!.some(x => !x.trim())) return 'Items and answers cannot be empty.'
      if (new Set(t.right).size !== right) return 'Two answers are the same.'
      if (answer.kind !== 'parts') return 'Match every item.'
      for (let i = 1; i <= left; i++) {
        const a = answer.value[String(i)]
        if (!a || a.kind !== 'choice' || !LETTERS.slice(0, right).includes(a.value)) return `Item ${i} has no answer.`
      }
      return null
    }
    case 'true_false':
      return answer.kind === 'choice' && (answer.value === 'T' || answer.value === 'F') ? null : 'Say whether it is true or false.'
    case 'text':
      if (answer.kind !== 'text' || !answer.value.trim()) return 'Write the right answer.'
      return null
    case 'order': {
      const n = t.items?.length ?? 0
      if (n < 3 || n > 8 || t.items!.some(x => !x.trim())) return 'Give 3–8 things to put in order, none empty.'
      if (new Set(t.items).size !== n) return 'Two of the things are the same.'
      if (others.some(o => o.items && o.items.length !== n)) return 'Every language needs the same number of things.'
      if (answer.kind !== 'order' || answer.value.join() !== LETTERS.slice(0, n).join()) return 'Write the things in their right order.'
      return null
    }
    case 'essay':
      if (answer.kind !== 'essay') return 'Say how the writing is marked.'
      if (answer.min && answer.max && answer.min > answer.max) return 'The most words must be more than the fewest.'
      return null
  }
}

/** The letters of the right choices, for marking options on screen (single, multi and matching). */
export function choiceKey(key: AnswerKey): string | string[] | Record<string, string> | null {
  if (key.kind === 'choice') return key.value
  if (key.kind === 'choices') return key.value
  if (key.kind === 'parts' && Object.values(key.value).every(v => v.kind === 'choice')) {
    return Object.fromEntries(Object.entries(key.value).map(([k, v]) => [k, (v as { value: string }).value]))
  }
  return null
}
