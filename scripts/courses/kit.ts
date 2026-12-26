/**
 * What the course files are built from. A task maker returns one question in Uzbek, Russian and
 * English with its answer, wrong options that come from real mistakes, a drawing made from the
 * same numbers, and a worked solution. Numbers come from a seed, so a build gives the same file.
 */
import type { QuestionType } from '../../shared/utils/bank'
import type { AnswerKey } from '../../shared/utils/math-check'

export type L = { uz: string, ru: string, en: string }
export type Lang = keyof L
export type Opt = string | L
export const LANGS: Lang[] = ['uz', 'ru', 'en']
export const LET = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

export type Rng = { int: (a: number, b: number) => number, pick: <T>(xs: readonly T[]) => T, shuffle: <T>(xs: readonly T[]) => T[], bool: () => boolean }
export function rng(seed: number): Rng {
  let s = seed >>> 0
  const next = () => {
    s = (s + 0x6D2B79F5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1))
  return {
    int,
    bool: () => next() < 0.5,
    pick: xs => xs[int(0, xs.length - 1)]!,
    shuffle: (xs) => {
      const a = [...xs]
      for (let i = a.length - 1; i > 0; i--) {
        const j = int(0, i);
        [a[i], a[j]] = [a[j]!, a[i]!]
      }
      return a
    }
  }
}

export const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en })
export const same = (s: string): L => ({ uz: s, ru: s, en: s })
export const perLang = (f: (lang: Lang) => string): L => ({ uz: f('uz'), ru: f('ru'), en: f('en') })
export const optText = (o: Opt, lang: Lang) => (typeof o === 'string' ? o : o[lang])

/** 12 000 inside a formula. */
export const int = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,')
const trim = (n: number, digits: number) => (Number.isInteger(n) ? String(n) : n.toFixed(digits).replace(/\.?0+$/, ''))
/** A decimal inside a formula: a comma in Uzbek and Russian, a point in English. */
export const dec = (n: number, lang: Lang, digits = 3) => lang === 'en' ? trim(n, digits) : trim(n, digits).replace('.', '{,}')
/** The same outside a formula, as in a drawing. */
export const decT = (n: number, lang: Lang, digits = 3) => lang === 'en' ? trim(n, digits) : trim(n, digits).replace('.', ',')
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b)
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
/** The Russian form of a noun after a number: 1 год, 2 года, 5 лет. */
export const ru = (n: number, one: string, few: string, many: string) => {
  const a = Math.abs(n) % 100
  const b = a % 10
  return a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many
}
export const en = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many)
export const frac = (a: number | string, b: number | string) => `\\frac{${a}}{${b}}`
/** A fraction in lowest terms; a whole number when it is one; mixed when asked. */
export function fr(a: number, b: number, mixed = false): string {
  const g = gcd(a, b)
  const [n, d] = [a / g, b / g]
  if (d === 1) return String(n)
  if (mixed && n > d) return `${Math.floor(n / d)}${frac(n % d, d)}`
  return frac(n, d)
}

export interface Question {
  type: QuestionType
  difficulty: number
  stem: L
  options?: Opt[]
  answer: AnswerKey
  figure?: string | L
  solution: L
  cols?: 1 | 2
  keys?: string[]
  unit?: L
  items?: L[]
  left?: L[]
  right?: Opt[]
}

/** A task whose answer is a number: a choice of four in a test, typed in by hand in practice. */
export interface Ask {
  stem: L
  /** The right answer as an option shows it. */
  right: Opt
  /** Answers that common mistakes give, the likeliest first. */
  wrong: Opt[]
  /** The number to type, when it can be typed. */
  typed?: { value: string, unit?: L }
  sol: L
  d: number
  figure?: string | L
  cols?: 1 | 2
  /** How many options there are; four when left out. */
  count?: number
}
export type Made = Ask | Question
export type Maker = (r: Rng) => Made
export const isAsk = (m: Made): m is Ask => 'sol' in m

/** The right option among three wrong ones, mixed. */
export function choice(r: Rng, right: Opt, wrong: Opt[], count = 4) {
  const seen = new Set([optText(right, 'uz')])
  const picked: Opt[] = []
  for (const w of wrong) {
    if (picked.length >= count - 1) break
    if (seen.has(optText(w, 'uz'))) continue
    seen.add(optText(w, 'uz'))
    picked.push(w)
  }
  if (picked.length < count - 1) throw new Error(`Not enough options for ${optText(right, 'uz')}`)
  const options = r.shuffle([right, ...picked])
  return { options, answer: { kind: 'choice', value: LET[options.indexOf(right)]! } as AnswerKey }
}

/** Numbers near the right one, positive and distinct. */
export function nearNums(r: Rng, ans: number, spread: number[] = [1, -1, 2, -2, 3, 10, -10, 5]) {
  const out: number[] = []
  for (const d of r.shuffle(spread)) {
    const v = ans + d
    if (v > 0 && !out.includes(v)) out.push(v)
  }
  for (let k = 4; out.length < 6; k++) if (!out.includes(ans + k)) out.push(ans + k)
  return out
}

interface NumSpec {
  stem: L
  ans: number
  /** Mistaken answers; numbers near the right one fill up the four. */
  wrong?: number[]
  /** What is counted: "km", "so‘m". */
  unit?: L | string
  sol: L
  d?: number
  figure?: string | L
  /** Only positive answers make sense (the default). */
  negative?: boolean
  /** The wrong options may not be above this. */
  max?: number
  /** Steps to neighbours used as wrong options. */
  spread?: number[]
}
/** A task with a whole or decimal number for its answer. */
export function numAsk(r: Rng, q: NumSpec): Ask {
  const whole = Number.isInteger(q.ans)
  if (!Number.isFinite(q.ans) || (!whole && Math.abs(q.ans * 1000 - Math.round(q.ans * 1000)) > 1e-6)) throw new Error(`A bad answer ${q.ans}: ${q.stem.uz}`)
  const unit = q.unit === undefined ? undefined : typeof q.unit === 'string' ? same(q.unit) : q.unit
  const show = (v: number): L => perLang(lg => `$${Number.isInteger(v) ? (v < 0 ? `-${int(-v)}` : int(v)) : dec(v, lg)}$${unit ? (unit[lg] === '%' ? '%' : ` ${unit[lg]}`) : ''}`)
  const round = (v: number) => Math.round(v * 1000) / 1000
  const step = whole ? 1 : 10 ** -(trim(q.ans, 3).split('.')[1]?.length ?? 0)
  const big = whole && Math.abs(q.ans) >= 1000 && q.ans % 100 === 0 ? (q.ans % 1000 === 0 ? 1000 : 100) : whole && Math.abs(q.ans) >= 100 && q.ans % 10 === 0 ? 10 : 1
  const near = (q.spread ?? r.shuffle([1, -1, 2, -2, 3, -3, 4, 5])).map(k => q.ans + k * step * (q.spread ? 1 : big))
  const ok = (v: number) => Number.isFinite(v) && round(v) !== round(q.ans) && (q.negative || v > 0) && (q.max === undefined || v <= q.max) && (!whole || Number.isInteger(round(v)))
  const wrong = [...r.shuffle((q.wrong ?? []).filter(ok)), ...near.filter(ok)].map(v => show(round(v)))
  const right = show(q.ans)
  return { stem: q.stem, right, wrong, typed: { value: trim(q.ans, 3), unit }, sol: q.sol, d: q.d ?? 2, figure: q.figure, cols: 2 }
}
/** A task with a formula for its answer: fractions, expressions, pairs. */
export const texAsk = (q: { stem: L, right: string, wrong: string[], sol: L, d?: number, figure?: string | L, typed?: string, cols?: 1 | 2, count?: number }): Ask =>
  ({ stem: q.stem, right: `$${q.right}$`, wrong: q.wrong.map(w => `$${w}$`), sol: q.sol, d: q.d ?? 2, figure: q.figure, cols: q.cols ?? 2, count: q.count, typed: q.typed ? { value: q.typed } : undefined })
/** A task with words for its answer. */
export const wordAsk = (q: { stem: L, right: Opt, wrong: Opt[], sol: L, d?: number, figure?: string | L, cols?: 1 | 2 }): Ask =>
  ({ stem: q.stem, right: q.right, wrong: q.wrong, sol: q.sol, d: q.d ?? 2, figure: q.figure, cols: q.cols })

/** Makes a question of a task: always a choice in a test; in practice often typed in. */
export function toQuestion(r: Rng, m: Made, typing: boolean): Question {
  if (!isAsk(m)) return m
  const base = { stem: m.stem, figure: m.figure, solution: m.sol, difficulty: m.d }
  if (typing && m.typed) return { ...base, type: 'number', answer: { kind: 'number', value: m.typed.value }, unit: m.typed.unit }
  const { options, answer } = choice(r, m.right, m.wrong, m.count)
  return { ...base, type: 'single', options, answer, cols: m.cols }
}

/** A question as a course file holds it. Pictures and the like that are the same everywhere stand once. */
export function toFile(q: Question) {
  const content = Object.fromEntries(LANGS.map((lang) => {
    const first = lang === 'uz'
    return [lang, {
      stem: q.stem[lang],
      ...(q.options ? { options: q.options.map(o => optText(o, lang)) } : {}),
      ...(q.figure && (typeof q.figure !== 'string' || first) ? { figure: typeof q.figure === 'string' ? q.figure : q.figure[lang] } : {}),
      ...(q.cols && first ? { cols: q.cols } : {}),
      ...(q.keys && first ? { keys: q.keys } : {}),
      ...(q.unit ? { unit: q.unit[lang] } : {}),
      ...(q.items ? { items: q.items.map(i => i[lang]) } : {}),
      ...(q.left ? { left: q.left.map(i => i[lang]) } : {}),
      ...(q.right ? { right: q.right.map(i => optText(i, lang)) } : {}),
      solution: q.solution[lang]
    }]
  }))
  return { type: q.type, content, answer: q.answer, difficulty: q.difficulty, points: 1 }
}
