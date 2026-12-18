/**
 * The question bank's shapes and the rules that use them: what a student may see of a question,
 * how an exam template turns answers into a score, how mastery, streaks and XP move.
 * Pure functions, shared by the server (the judge) and the pages; covered by tests/bank.test.ts.
 */
import { checkAnswer, markParts, parseNumber, sameExpression, type AnswerKey, type Given } from './math-check'

export type Lang = 'uz' | 'ru' | 'en'
export const LANGS: Lang[] = ['uz', 'ru', 'en']
export type Localized = { uz: string, ru?: string, en?: string }

/** Why a student reports a question. */
export const REPORT_REASONS = ['wrong_answer', 'unclear', 'typo', 'no_picture', 'other'] as const
export type ReportReason = typeof REPORT_REASONS[number]

export type QuestionType = 'single' | 'multi' | 'blanks' | 'number' | 'expression' | 'two_part' | 'matching'
export const QUESTION_TYPES: QuestionType[] = ['single', 'multi', 'blanks', 'number', 'expression', 'two_part', 'matching']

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
  solution?: string
}
export type QuestionContent = { uz: QuestionText, ru?: QuestionText, en?: QuestionText }

export interface TemplateSection {
  /** 1-based positions in the test, inclusive. */
  from: number
  to: number
  type: QuestionType
  /** Marks for a fully right answer; part answers earn their share. */
  points: number
  label: Localized
  /** The subject its questions come from; read from the label when absent (see sectionSubject). */
  subject?: Subject
}

export type Subject = 'maths' | 'thinking' | 'english'
export const SUBJECTS: Subject[] = ['maths', 'thinking', 'english']

/** The subject a section's questions should come from, or null when any will do (older formats). */
export function sectionSubject(s: Pick<TemplateSection, 'subject' | 'label'>): Subject | null {
  if (s.subject) return s.subject
  const en = (s.label.en ?? s.label.uz).toLowerCase()
  if (/english|ingliz/.test(en)) return 'english'
  if (/critical thinking|tanqidiy/.test(en)) return 'thinking'
  if (/math|problem solving|matematika|muammolarni/.test(en)) return 'maths'
  return null
}
export interface TemplateScale {
  /** The scaled score a perfect paper gets. */
  max: number
  /** The score a certificate needs. */
  pass: number
  /** Grade bands, highest first. */
  bands: { label: string, min: number }[]
}

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

export const pickLang = <T>(v: { uz: T, ru?: T, en?: T }, lang: string): T =>
  (v as Record<string, T | undefined>)[lang] ?? v.uz

/** What the student sees: the text in their language, never the answer or the solution. */
/** A finished mock's score: raw points, the scaled score and band, and points per section. */
export interface AttemptScore {
  raw: number
  max: number
  scaled: number
  band: string | null
  bySection: { label: string, points: number, max: number }[]
}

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
}

export function toPublic(q: { id: number, type: QuestionType, topicId: number, content: QuestionContent }, lang: string): PublicQuestion {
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
  return out
}

/** The answer key written out for a result screen: "B", "7/8", "a) 3; b) 2x+1", "1–B, 2–A". */
export function describeAnswer(key: AnswerKey, type: QuestionType, text?: QuestionText): string {
  switch (key.kind) {
    case 'choice': {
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
      return key.value.join(', ')
    default:
      return key.value
  }
}

/** The student's answer written out the same way. */
export function describeGiven(given: Given | null | undefined, type: QuestionType): string {
  if (given === null || given === undefined || given === '') return '—'
  if (typeof given === 'string') return given
  if (Array.isArray(given)) return given.join(', ')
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

/** The share of the marks an answer earns: 0 or 1, or the part right for two-part and matching. */
export function markAnswer(key: AnswerKey, given: Given | null | undefined): { correct: boolean, share: number, parts?: Record<string, boolean> } {
  if (isBlank(given)) return { correct: false, share: 0 }
  if (key.kind === 'parts') {
    const parts = markParts(key, given as Given)
    const values = Object.values(parts)
    const right = values.filter(Boolean).length
    return { correct: right === values.length && values.length > 0, share: values.length ? right / values.length : 0, parts }
  }
  const ok = checkAnswer(key, given)
  return { correct: ok, share: ok ? 1 : 0 }
}

/** The section a 1-based position falls in. */
export const sectionAt = (sections: TemplateSection[], position: number) =>
  sections.find(s => position >= s.from && position <= s.to)

export const templateLength = (sections: TemplateSection[]) => Math.max(0, ...sections.map(s => s.to))

/**
 * A template's sections as the runner shows them: one per subject (Critical thinking, Maths,
 * English). Consecutive ranges with the same label count as one section.
 */
export function groupSections(sections: TemplateSection[], lang: string) {
  const out: { label: string, from: number, to: number, count: number }[] = []
  for (const s of [...sections].sort((a, b) => a.from - b.from)) {
    const label = pickLang(s.label, lang)
    const last = out.at(-1)
    if (last && last.label === label && last.to + 1 === s.from) {
      last.to = s.to
      last.count = last.to - last.from + 1
    } else {
      out.push({ label, from: s.from, to: s.to, count: s.to - s.from + 1 })
    }
  }
  return out
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Raw marks to a scaled score and a band. `shares[i]` is the share earned at position i + 1. */
export function scoreTest(sections: TemplateSection[], scale: TemplateScale, shares: number[], lang: string = 'uz') {
  let raw = 0
  let max = 0
  const bySection = sections.map((s) => {
    let points = 0
    for (let p = s.from; p <= s.to; p++) points += s.points * Math.max(0, Math.min(1, shares[p - 1] ?? 0))
    const smax = s.points * (s.to - s.from + 1)
    raw += points
    max += smax
    return { label: pickLang(s.label, lang), points: round1(points), max: round1(smax) }
  })
  const scaled = max ? round1((raw / max) * scale.max) : 0
  const band = scale.bands.find(b => scaled >= b.min)?.label ?? null
  return { raw: round1(raw), max: round1(max), scaled, band, bySection }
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
  /** Finishing a mock, plus one per raw mark. */
  mock: 50
}

/** Phone numbers as +998XXXXXXXXX; null when it is not an Uzbek mobile number. */
export function normalizePhone(input: string): string | null {
  const digits = String(input ?? '').replace(/\D/g, '')
  const local = digits.startsWith('998') ? digits.slice(3) : digits
  return /^\d{9}$/.test(local) ? `+998${local}` : null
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
