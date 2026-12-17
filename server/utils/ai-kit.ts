/**
 * Pure helpers around the AI features, free of Nuxt so tests can import them: reading JSON out of
 * a model's reply, carrying a translation into a question without breaking its structure, and
 * turning a generated question into one the bank accepts.
 */
import type { AnswerKey } from '../../shared/utils/math-check'
import type { QuestionText, QuestionType } from '../../shared/utils/bank'

/** The JSON in a reply, also when it is wrapped in ``` fences or has words around it. */
export function parseModelJson<T>(text: string): T {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text)
  const body = (fenced ? fenced[1]! : text).trim()
  try {
    return JSON.parse(body) as T
  } catch {
    const start = body.search(/[[{]/)
    const end = Math.max(body.lastIndexOf('}'), body.lastIndexOf(']'))
    if (start !== -1 && end > start) return JSON.parse(body.slice(start, end + 1)) as T
    throw new Error('The model did not answer with JSON.')
  }
}

/** The parts of a question's text a translator should see. */
export function translatable(t: QuestionText) {
  const out: Record<string, unknown> = { stem: t.stem }
  if (t.options?.length) out.options = t.options
  if (t.parts?.length) out.parts = t.parts.map(p => p.label)
  if (t.left?.length) out.left = t.left
  if (t.right?.length) out.right = t.right
  if (t.solution) out.solution = t.solution
  if (t.passage) out.passage = t.passage
  if (t.passageTitle) out.passageTitle = t.passageTitle
  return out
}

const str = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v.trim() : fallback)
const list = (v: unknown, like: string[] | undefined) =>
  like ? like.map((x, i) => (Array.isArray(v) ? str(v[i], x) : x)) : undefined

/**
 * A translation laid over the original: same number of options, parts and items, the same picture
 * and recording; anything the model left out stays as in the original.
 */
export function mergeTranslation(src: QuestionText, tr: Record<string, unknown> | null | undefined): QuestionText {
  const t = tr ?? {}
  const out: QuestionText = { stem: str(t.stem, src.stem) }
  if (src.options) out.options = list(t.options, src.options)
  if (src.parts) out.parts = src.parts.map((p, i) => ({ key: p.key, label: Array.isArray(t.parts) ? str(t.parts[i], p.label) : p.label }))
  if (src.left) out.left = list(t.left, src.left)
  if (src.right) out.right = list(t.right, src.right)
  if (src.solution) out.solution = str(t.solution, src.solution)
  if (src.passage) out.passage = str(t.passage, src.passage)
  if (src.passageTitle) out.passageTitle = str(t.passageTitle, src.passageTitle)
  return out
}

/** Formulas, pictures and blanks in a text: a translation must keep every one of them. */
export const protectedBits = (s: string) => [...s.matchAll(/\$\$[\s\S]+?\$\$|\$[^$]+\$|!\[[^\]]*\]\([^)]+\)|\{\{\d+\}\}/g)].map(m => m[0])

/** Whether a translated text kept every formula, picture and blank of the original. */
export function keptProtected(src: string, out: string) {
  const need = protectedBits(src)
  const have = protectedBits(out)
  return need.every(b => have.includes(b))
}

export interface GeneratedQuestion {
  type: QuestionType
  stem: string
  options?: string[]
  answer: AnswerKey
  solution?: string
  difficulty: number
}

/**
 * One generated question as the bank stores it, or a reason it cannot be used. Accepts single
 * choice ({ options, answer: "B" }), several choices ({ options, answer: ["A","C"] }) and number
 * answers ({ answer: "12" }).
 */
export function toGenerated(raw: unknown, type: QuestionType, difficulty: number): GeneratedQuestion | string {
  if (!raw || typeof raw !== 'object') return 'not an object'
  const r = raw as Record<string, unknown>
  const stem = typeof r.stem === 'string' ? r.stem.trim() : ''
  if (stem.length < 5) return 'no question text'
  const solution = typeof r.solution === 'string' && r.solution.trim() ? r.solution.trim().slice(0, 4000) : undefined
  const d = Number.isInteger(r.difficulty) && (r.difficulty as number) >= 1 && (r.difficulty as number) <= 5 ? r.difficulty as number : difficulty
  if (type === 'single' || type === 'multi') {
    const options = Array.isArray(r.options) ? r.options.map(o => String(o).trim()).filter(Boolean) : []
    if (options.length < 3 || options.length > (type === 'multi' ? 8 : 6)) return 'needs 3–6 options'
    if (new Set(options).size !== options.length) return 'options repeat'
    const letters = 'ABCDEFGH'.slice(0, options.length)
    const norm = (v: unknown) => String(v ?? '').trim().toUpperCase().replace(/[^A-H]/g, '').slice(0, 1)
    if (type === 'single') {
      const a = norm(r.answer)
      if (!a || !letters.includes(a)) return 'answer is not one of the options'
      return { type, stem, options: options.map(o => o.slice(0, 500)), answer: { kind: 'choice', value: a }, solution, difficulty: d }
    }
    const as = (Array.isArray(r.answer) ? r.answer : String(r.answer ?? '').split(/[,\s]+/)).map(norm).filter(a => a && letters.includes(a))
    if (!as.length) return 'answer is not one of the options'
    return { type, stem, options: options.map(o => o.slice(0, 500)), answer: { kind: 'choices', value: [...new Set(as)].sort() }, solution, difficulty: d }
  }
  if (type === 'number') {
    const v = String(r.answer ?? '').trim().replace(',', '.')
    if (!/^-?\d+(\.\d+)?(\/\d+)?$/.test(v)) return 'answer is not a number'
    return { type, stem, answer: { kind: 'number', value: v }, solution, difficulty: d }
  }
  return `cannot generate ${type} questions`
}

/** Whether a second solving pass agrees with the generated answer key. */
export function sameAnswer(key: AnswerKey, checked: unknown): boolean {
  if (key.kind === 'choice') return String(checked ?? '').trim().toUpperCase().replace(/[^A-H]/g, '').slice(0, 1) === key.value
  if (key.kind === 'choices') {
    const got = (Array.isArray(checked) ? checked : String(checked ?? '').split(/[,\s]+/)).map(v => String(v).trim().toUpperCase().replace(/[^A-H]/g, '').slice(0, 1)).filter(Boolean)
    return [...new Set(got)].sort().join() === [...key.value].sort().join()
  }
  if (key.kind === 'number') {
    const num = (v: string) => {
      const [a, b] = v.replace(',', '.').split('/')
      return b ? Number(a) / Number(b) : Number(a)
    }
    const x = num(String(checked ?? '').trim())
    return Number.isFinite(x) && Math.abs(x - num(key.value)) < 1e-9
  }
  return false
}
