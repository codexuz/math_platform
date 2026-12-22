/**
 * Finding what of a course has no Russian or English yet, and putting translations in. Only what is
 * empty is filled, so what a person wrote stays. Pure, so tests can run it; the work itself is in
 * jobs/translate.ts.
 */
import { BLANK_RE, questionProblem, type QuestionContent, type QuestionText, type QuestionType } from '../../shared/utils/bank'
import type { AnswerKey } from '../../shared/utils/math-check'

export type Into = 'ru' | 'en'
export const INTO: Into[] = ['ru', 'en']
/** The Uzbek texts with their translation. */
export type Said = Map<string, string>

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
/** Has a word in it, besides maths and blanks: "12 + 5" is the same in every language. */
const wordy = (s: string) => /\p{L}{2}/u.test(s.replace(/\$[^$]*\$/g, ' ').replace(BLANK_RE, ' ').replace(/https?:\S+/g, ' '))

const TEXTS = ['stem', 'passage', 'passageTitle', 'unit', 'solution'] as const
const LISTS = ['options', 'left', 'right', 'items'] as const
const textsOf = (q: QuestionText) => [...TEXTS.map(k => q[k]), ...LISTS.flatMap(k => q[k] ?? []), ...(q.parts ?? []).map(p => p.label)].filter((t): t is string => !!t?.trim())

/** Every Uzbek text of a value that has none in a language, however deep it is. */
export function gaps(value: unknown, into: Into): string[] {
  if (Array.isArray(value)) return value.flatMap(v => gaps(v, into))
  if (!isObject(value)) return []
  if (typeof value.uz === 'string') return value.uz.trim() && !(typeof value[into] === 'string' && value[into].trim()) ? [value.uz] : []
  if (isObject(value.uz)) return value[into] ? [] : textsOf(value.uz as unknown as QuestionText)
  return Object.values(value).flatMap(v => gaps(v, into))
}

const say = (text: string, said: Said) => (wordy(text) ? said.get(text) : text)
/** The value with its gaps filled from the translations; one that is missing leaves its gap. */
export function fillGaps<T>(value: T, into: Into, said: Said): T {
  if (Array.isArray(value)) return value.map(v => fillGaps(v, into, said)) as T
  if (!isObject(value) || !gaps(value, into).length) return value
  if (typeof value.uz === 'string') {
    const text = say(value.uz, said)
    return text ? { ...value, [into]: text } : value
  }
  if (isObject(value.uz)) {
    const q = value.uz as unknown as QuestionText
    if (textsOf(q).some(t => !say(t, said))) return value
    const put = (t: string) => (t.trim() ? say(t, said)! : t)
    const own: QuestionText = { ...q }
    for (const k of TEXTS) if (q[k]) own[k] = put(q[k])
    for (const k of LISTS) if (q[k]) own[k] = q[k].map(put)
    if (q.parts) own.parts = q.parts.map(p => ({ ...p, label: put(p.label) }))
    return { ...value, [into]: own }
  }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillGaps(v, into, said)])) as T
}

/** What has to be asked for: each text once. */
export const toAsk = (texts: string[]) => [...new Set(texts)].filter(wordy)

/**
 * Whether a question can be put into another language at all: where learners type a word in, its key
 * is in the language it was written in. In a language course that is the language they learn.
 */
const typed = (a: AnswerKey): string[] => (a.kind === 'text' ? [a.value, ...a.alts ?? []] : a.kind === 'parts' ? Object.values(a.value).flatMap(typed) : [])
export function canTranslate(type: QuestionType, answer: AnswerKey, language: boolean) {
  return language || !(['text', 'blanks'] as QuestionType[]).includes(type) || !typed(answer).some(wordy)
}
/** A question with its gaps filled, or as it was when the translation would break it. */
export function fillQuestion(q: { type: QuestionType, content: QuestionContent, answer: AnswerKey }, into: Into, said: Said): QuestionContent {
  const content = fillGaps(q.content, into, said)
  return content !== q.content && questionProblem(q.type, content, q.answer) ? q.content : content
}

/** Texts in portions a model answers well. */
export function portions(texts: string[], most = 30, chars = 5000): string[][] {
  const out: string[][] = []
  let size = 0
  for (const t of texts) {
    if (!out.length || out.at(-1)!.length >= most || size + t.length > chars) {
      out.push([])
      size = 0
    }
    out.at(-1)!.push(t)
    size += t.length
  }
  return out
}

const TONGUE: Record<Into, string> = { ru: 'Russian', en: 'English' }
export const courseTranslator = (teaches: string | null) => `You translate a course for primary-school children in Uzbekistan from Uzbek. Write simply, naturally and correctly, as to a child. ${teaches ? `The course teaches ${teaches}: words and sentences in ${teaches} are what the children learn, so return those exactly as they are, and translate only the Uzbek around them. ` : ''}Keep Markdown, line breaks, numbers, names, emoji, formulas between $ signs and marks such as {{1}} exactly as they are. Never add an explanation or an answer. Answer with JSON only.`
export const coursePrompt = (texts: string[], into: Into) => `Translate each text into ${TONGUE[into]}. Answer {"texts": [{"n": 1, "text": "…"}]} with every number once.\n\n${JSON.stringify(texts.map((text, i) => ({ n: i + 1, text })))}`

const marks = (s: string) => JSON.stringify([(s.match(BLANK_RE) ?? []).sort(), (s.match(/\$[^$]+\$/g) ?? []).length])
/** The usable translations of a reply: ones that kept their blanks and formulas. */
export function readTranslations(texts: string[], reply: unknown): Said {
  const list = isObject(reply) && Array.isArray(reply.texts) ? reply.texts : []
  return new Map(list.flatMap((r): [string, string][] => {
    const from = isObject(r) ? texts[Number(r.n) - 1] : undefined
    const text = isObject(r) && typeof r.text === 'string' ? r.text.trim() : ''
    return from && text && marks(from) === marks(text) && text.length <= from.length * 3 + 60 ? [[from, text]] : []
  }))
}
