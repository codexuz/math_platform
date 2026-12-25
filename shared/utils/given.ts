/**
 * A learner's answer to a question: its letters, whether it is empty, and how it is written out.
 * Apart from `bank.ts` because the phone app uses it too, and marking (with its maths library)
 * stays on the server.
 */
import type { Lang, QuestionText, QuestionType } from './bank'
import type { Given } from './math-check'

/** Why a student reports a question. */
export const REPORT_REASONS = ['wrong_answer', 'unclear', 'typo', 'no_picture', 'other'] as const
export type ReportReason = typeof REPORT_REASONS[number]

/** The longest written answer, in characters. */
export const ESSAY_CHARS = 6000

/** The two answers of a true-or-false question. */
export const TRUTH: Record<Lang, { T: string, F: string }> = { uz: { T: 'To‘g‘ri', F: 'Noto‘g‘ri' }, ru: { T: 'Верно', F: 'Неверно' }, en: { T: 'True', F: 'False' } }

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

/** Things put in order, written out: "one → two → three". */
export const inOrder = (letters: string[], text?: QuestionText) => letters.map(l => text?.items?.[LETTERS.indexOf(l)] ?? l).join(' → ')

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
