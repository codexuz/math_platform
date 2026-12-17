/**
 * Shared shapes for the school-entrance bank (Presidential, Al-Xorazmiy, Mirzo Ulug'bek).
 * A generator returns one question in Uzbek, Russian and English with its answer key, a figure
 * and a worked solution. Options may differ by language (an L) or be the same everywhere (a string).
 */
import type { QuestionContent, QuestionText } from '../../shared/utils/bank'
import type { AnswerKey } from '../../shared/utils/math-check'
import type { Rng } from '../generators'

export type L = { uz: string, ru: string, en: string }
export type Opt = string | L
export type Lang = keyof L
export const LANGS: Lang[] = ['uz', 'ru', 'en']

export interface PrepQ {
  topic: string
  type: 'single' | 'multi' | 'blanks'
  difficulty: number
  stem: L
  options?: Opt[]
  answer: AnswerKey
  /** One SVG for every language, or one per language when it carries words. */
  figure?: string | L
  solution: L
  cols?: 1 | 2
  keys?: string[]
  passage?: string
  passageTitle?: string
}

export interface PrepGen {
  key: string
  topic: string
  make: (r: Rng) => PrepQ
}

export const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en })
export const same = (s: string): L => ({ uz: s, ru: s, en: s })
export const optText = (o: Opt, lang: Lang) => (typeof o === 'string' ? o : o[lang])
export const LET = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

/** 12 000 with a no-break space, as numbers are printed in Uzbekistan. */
export const int = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
/** A decimal with a comma (uz, ru) or a point (en). */
export const dec = (n: number, lang: Lang, digits = 2) => {
  const s = n.toFixed(digits).replace(/\.?0+$/, '')
  return lang === 'en' ? s : s.replace('.', ',')
}
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))

/** "4 ta" in Uzbek, a bare number elsewhere (the options of counting questions). */
export const ta = (n: number | string): L => l(`${n} ta`, `${n}`, `${n}`)

/** The right option among wrong ones, shuffled: options and the answer letter. */
export function choice(r: Rng, right: Opt, wrong: Opt[], count = 4) {
  const key = (o: Opt) => optText(o, 'uz')
  const seen = new Set([key(right)])
  const picked: Opt[] = []
  for (const w of wrong) {
    if (picked.length >= count - 1) break
    if (seen.has(key(w))) continue
    seen.add(key(w))
    picked.push(w)
  }
  if (picked.length < count - 1) throw new Error(`Not enough distinct options for ${key(right)}`)
  const options = r.shuffle([right, ...picked])
  return { options, answer: { kind: 'choice', value: LET[options.indexOf(right)]! } as AnswerKey }
}

/** Wrong numbers near the right one, positive and distinct. */
export function nearNums(r: Rng, ans: number, spread: number[] = [1, -1, 2, -2, 3, 10, -10, 5]) {
  const out: number[] = []
  for (const d of r.shuffle(spread)) {
    const v = ans + d
    if (v > 0 && v !== ans && !out.includes(v)) out.push(v)
  }
  for (let k = 4; out.length < 6; k++) if (!out.includes(ans + k)) out.push(ans + k)
  return out
}

/**
 * A question as the bank stores it. English items keep only the Uzbek slot (the instructions
 * around them are translated by the app); pictures, keys and reading texts are stored once.
 */
export function toContent(q: PrepQ): QuestionContent {
  const english = q.topic.startsWith('p-grammar') || q.topic === 'p-vocab' || q.topic === 'p-reading'
  const langs = english ? (['uz'] as const) : LANGS
  const content = {} as QuestionContent
  for (const lang of langs) {
    const t: QuestionText = { stem: q.stem[lang], solution: q.solution[lang] }
    if (q.options) t.options = q.options.map(o => optText(o, lang))
    if (q.figure) {
      if (typeof q.figure === 'string') {
        if (lang === 'uz') t.figure = q.figure
      } else {
        t.figure = q.figure[lang]
      }
    }
    if (q.cols && lang === 'uz') t.cols = q.cols
    if (q.keys && lang === 'uz') t.keys = q.keys
    if (q.passage && lang === 'uz') {
      t.passage = q.passage
      t.passageTitle = q.passageTitle
    }
    content[lang] = t
  }
  return content
}
