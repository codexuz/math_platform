/**
 * The games of a level. A level says what it practises (`GameSpec`: a maths skill, some words, some
 * sentences, several of these, or a mix of its unit); `makeRounds` turns that into rounds, and `isRight` checks a
 * learner's move. The server makes and checks rounds and the app plays them, so both use this file.
 * It is pure (its only import is the list of languages); covered by tests/rounds.test.ts.
 *
 * In every game the move is the learning: joining pieces that fill a length, putting a number at its
 * place, levelling a scale. No round has a clock or lives.
 */
import type { Localized } from './bank'
import { isTaughtLang, languageOf, type TaughtLang } from './languages'

export const GAME_KINDS = ['build', 'catch', 'sort', 'place', 'balance', 'pairs'] as const
export type GameKind = typeof GAME_KINDS[number]
export const MATHS_SKILLS = ['numbers', 'add', 'subtract', 'multiply', 'divide', 'fractions'] as const
export type MathsSkill = typeof MATHS_SKILLS[number]

/** The games that can practise each maths skill. */
export const SKILL_GAMES: Record<MathsSkill, GameKind[]> = {
  numbers: ['build', 'place', 'sort', 'catch'],
  add: ['build', 'catch', 'balance', 'place'],
  subtract: ['catch', 'balance', 'place'],
  multiply: ['build', 'catch', 'sort', 'balance'],
  divide: ['catch', 'sort', 'balance'],
  fractions: ['build', 'place', 'sort', 'catch']
}
export const WORD_GAMES: GameKind[] = ['pairs', 'catch', 'build', 'sort']

/** What a word is about: "sort" puts words into baskets by it (named in the app's `ask.cat` texts). */
export const WORD_GROUPS = ['animals', 'food', 'family', 'school', 'nature', 'transport', 'body', 'clothes', 'colours', 'numbers', 'people', 'actions', 'time', 'sport', 'other'] as const
/** A word in the learners' three languages, and in any others that are taught (by code). */
export type WordForms = { uz: string, ru: string, en: string } & Partial<Record<TaughtLang, string>>
/** What a language adds to a word: the article of a noun, and how the word is read. */
export interface WordNote { article?: string, reading?: string, related?: string }
export const WORD_PARTS = ['noun', 'verb', 'adjective', 'adverb', 'number', 'phrase', 'other'] as const
export type WordPart = typeof WORD_PARTS[number]
export interface Word {
  key: string
  category: string
  /** An uploaded picture; the emoji stands in where there is none. */
  image?: string | null
  emoji: string
  forms: WordForms
  notes: Partial<Record<TaughtLang, WordNote>>
  part?: WordPart | null
  /** A sentence with the word, in the languages it is written in. */
  example?: Partial<WordForms> | null
}
/** A word as it is learnt: "der Hund", "l’arbre", "dog". */
export function wordText(w: Pick<Word, 'forms' | 'notes'>, lang: TaughtLang) {
  const form = w.forms[lang] ?? ''
  const article = w.notes[lang]?.article
  return form && article ? `${article}${article.endsWith('’') ? '' : ' '}${form}` : form
}

export interface MathsSpec {
  type: 'maths'
  skill: MathsSkill
  games: GameKind[]
  /** The largest number (numbers, add, subtract). */
  max?: number
  /** Times tables (multiply, divide). */
  tables?: number[]
  /** Denominators (fractions). */
  dens?: number[]
}
export interface WordsSpec {
  type: 'words'
  /** Word keys. */
  words: string[]
  games: GameKind[]
  /** What "sort" sorts by: the word's group, or its article (der, die, das). */
  sortBy?: 'category' | 'article'
}
export interface SentencesSpec { type: 'sentences', items: { text: string, sub?: string, meaning: Localized }[] }
/** Two things that belong together, of any subject: a term and its meaning, a country and its capital. */
export interface MatchSpec { type: 'match', items: { left: Localized, right: Localized, emoji?: string }[] }
/** Things that belong to two or three groups, of any subject: living and non-living, nouns and verbs. */
export interface GroupsSpec { type: 'groups', groups: { name: Localized, items: Localized[] }[] }
/** The kinds of exercises, and which a course can have. */
export const EXERCISE_KINDS = ['words', 'sentences', 'games', 'match', 'groups'] as const
export type ExerciseKind = typeof EXERCISE_KINDS[number]
export const exerciseKinds = (subject: string): ExerciseKind[] => (isTaughtLang(subject) ? ['words', 'sentences', 'match', 'groups'] : ['games', 'match', 'groups'])
/** One exercise of a lesson: a card in the course builder. */
export type Activity = MathsSpec | WordsSpec | SentencesSpec | MatchSpec | GroupsSpec
/** A lesson with several exercises, played one after another. */
export interface SetSpec { type: 'set', items: Activity[] }
/** A unit's review: rounds from its lessons. */
export interface MixSpec { type: 'mix' }
export type GameSpec = Activity | SetSpec | MixSpec

/** A lesson's games as its list of exercises, and back. */
export const activitiesOf = (spec: GameSpec | null | undefined): Activity[] => (!spec || spec.type === 'mix' ? [] : spec.type === 'set' ? spec.items : [spec])
export const specOf = (items: Activity[]): GameSpec | null => (items.length > 1 ? { type: 'set', items } : items[0] ?? null)

/** Something on a card: a word, a number, a fraction ("3/4") or a picture (an uploaded one, else an emoji). */
export interface Face { label: string, emoji?: string, image?: string, sub?: string }
/** Something to hear. The server adds the address of its recording; without one nothing plays. */
export interface Say { text: string, lang: TaughtLang, url?: string }
interface Common {
  /** What to do: a key of the app's `ask` texts, with its values. */
  ask: string
  vars?: Record<string, string | number>
  show?: Face
  say?: Say
  /** Review items the round practises; for pairs and word sorting, one per card in order ('' for a card that is only there to fill the round). */
  items: string[]
}
/** New words, seen and heard before they are played. Not scored. */
export interface MeetRound extends Common { game: 'meet', cards: (Face & { meaning: string, say: Say })[] }
/** Match each left card with its right one. */
export interface PairsRound extends Common { game: 'pairs', left: Face[], right: (Face & { of: number, say?: Say })[] }
/** Things drift down; catch every right one. */
export interface CatchRound extends Common { game: 'catch', drops: (Face & { ok: boolean })[] }
/** Put tiles in order to make a word or a sentence. */
export interface SpellRound extends Common { game: 'build', mode: 'order', tiles: string[], answer: string[], join: string, rtl?: true }
/** Lay pieces end to end until they are exactly as long as the gap. */
export interface SumRound extends Common { game: 'build', mode: 'sum', tiles: { label: string, value: number }[], total: number, label: string }
/** Put each card in its basket. A basket is named by a key of the app's `bins` texts, or by its own name after "=". */
export interface SortRound extends Common { game: 'sort', bins: string[], cards: (Face & { bin: number })[] }
/** Put the marker where the number belongs. */
export interface PlaceRound extends Common { game: 'place', from: number, to: number, steps: number, value: number, label: string, ends: [string, string] }
/** Add weights until the scale is level. */
export interface BalanceRound extends Common { game: 'balance', left: string, leftValue: number, right: string, rightValue: number, weights: number[] }
export type Round = MeetRound | PairsRound | CatchRound | SpellRound | SumRound | SortRound | PlaceRound | BalanceRound
/** A move: tile, drop or weight numbers in order; the basket of each card; `[left, right]` tries; or the place. */
export type Move = number | number[] | [number, number][]

export const ROUNDS_PER_LEVEL = 7
export const REVIEW_ROUNDS = 2
type Rand = () => number

// ---------- Checking ----------

const list = (m: Move | null | undefined): number[] => (Array.isArray(m) && m.every(x => typeof x === 'number') ? m as number[] : [])
const distinct = (a: number[]) => new Set(a).size === a.length

/** Whether each card of the round was right at the first try (one value for games with one answer). */
export function cardResults(round: Round, move: Move | null | undefined): boolean[] {
  switch (round.game) {
    case 'meet': return round.cards.map(() => true)
    case 'pairs': {
      const tries = Array.isArray(move) ? (move as unknown[]).filter((x): x is [number, number] => Array.isArray(x) && x.length === 2) : []
      return round.left.map((_, i) => {
        const first = tries.find(t => t[0] === i)
        return !!first && round.right[first[1]]?.of === i
      })
    }
    case 'sort': {
      const m = list(move)
      return round.cards.map((c, i) => m[i] === c.bin)
    }
    case 'catch': {
      const m = list(move)
      const want = round.drops.flatMap((d, i) => (d.ok ? [i] : []))
      return [m.every(i => round.drops[i]?.ok) && want.every(i => m.includes(i))]
    }
    case 'build': {
      const m = list(move)
      if (!m.length || !distinct(m) || m.some(i => !(i in round.tiles))) return [false]
      if (round.mode === 'order') return [m.map(i => round.tiles[i]).join(round.join) === round.answer.join(round.join)]
      return [m.reduce((n, i) => n + round.tiles[i]!.value, 0) === round.total]
    }
    case 'place': return [typeof move === 'number' && Math.abs(move - round.value) < (round.to - round.from) / round.steps / 2]
    case 'balance': {
      const m = list(move)
      return [m.length > 0 && distinct(m) && m.reduce((n, i) => n + (round.weights[i] ?? Number.NaN), round.rightValue) === round.leftValue]
    }
  }
}
export const isRight = (round: Round, move: Move | null | undefined) => cardResults(round, move).every(Boolean)

/** Review items with whether each went right (words only met come back soon too): per card where cards carry one item each, else together. */
export function itemResults(round: Round, move: Move | null | undefined): { item: string, right: boolean }[] {
  const cards = cardResults(round, move)
  const right = cards.every(Boolean)
  const each = cards.length === round.items.length
  return round.items.map((item, i) => ({ item, right: each ? cards[i]! : right })).filter(r => r.item)
}

/** One to three stars for a finished level: a level can always be finished. */
export function starsFor(correct: number, total: number): number {
  const share = total ? correct / total : 1
  return share >= 0.9 ? 3 : share >= 0.6 ? 2 : 1
}

// ---------- Reviews ----------

/** Days until an item comes back, by how many times in a row it went right. */
export const REVIEW_DAYS = [1, 2, 4, 8, 16, 32, 64]
export function nextBox(box: number | null, right: boolean): { box: number, days: number } {
  const b = right ? Math.min(REVIEW_DAYS.length - 1, box === null ? 0 : box + 1) : 0
  return { box: b, days: REVIEW_DAYS[b]! }
}

// ---------- Making rounds ----------

const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))
const pick = <T>(r: Rand, a: readonly T[]): T => a[Math.floor(r() * a.length)]!
export function shuffle<T>(a: readonly T[], r: Rand): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const frac = (n: number, d: number) => `${n}/${d}`

/** Drops for "catch": the right ones and the others, no label twice across the two. */
function drops(r: Rand, ok: string[], no: string[], nOk = 3, nNo = 4) {
  const good = shuffle([...new Set(ok)], r).slice(0, nOk)
  const bad = shuffle([...new Set(no)].filter(x => !good.includes(x)), r).slice(0, nNo)
  return shuffle([...good.map(label => ({ label, ok: true })), ...bad.map(label => ({ label, ok: false }))], r)
}
/** Two baskets of three cards each, as evenly as the values allow. */
function sortCards(r: Rand, yes: string[], no: string[]) {
  return shuffle([
    ...shuffle([...new Set(yes)], r).slice(0, 3).map(label => ({ label, bin: 0 })),
    ...shuffle([...new Set(no)], r).slice(0, 3).map(label => ({ label, bin: 1 }))
  ], r)
}
const range = (lo: number, hi: number) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i)

/** A round number line for numbers up to `max`: its end and how many steps it has. */
function lineFor(max: number) {
  const to = max <= 10 ? 10 : max <= 20 ? 20 : max <= 100 ? 100 : max <= 1000 ? 1000 : 10 ** Math.ceil(Math.log10(max))
  return { to, steps: to <= 20 ? to : 20 }
}

function placeNumber(r: Rand, max: number, common: { items: string[] }): PlaceRound {
  const { to, steps } = lineFor(max)
  const value = (to / steps) * int(r, 1, steps - 1)
  return { game: 'place', ask: 'place', vars: { n: value }, show: { label: String(value) }, from: 0, to, steps, value, label: String(value), ends: ['0', String(to)], ...common }
}

function balance(r: Rand, left: string, leftValue: number, common: { items: string[] }): BalanceRound {
  // The right pan starts with part of the amount; one or two weights finish it.
  const missing = int(r, Math.min(2, leftValue), Math.max(2, Math.ceil(leftValue * 0.7)))
  const base = Math.max(0, leftValue - missing)
  const need = leftValue - base
  const parts = need >= 4 && r() < 0.5
    ? (() => {
        const a = int(r, 1, need - 1)
        return [a, need - a]
      })()
    : [need]
  const others = shuffle(range(1, Math.max(6, need + 4)).filter(n => !parts.includes(n)), r).slice(0, 5 - parts.length)
  return { game: 'balance', ask: 'balance', left, leftValue, right: base ? String(base) : '', rightValue: base, weights: shuffle([...parts, ...others], r), ...common }
}

function sum(r: Rand, total: number, label: string, parts: { label: string, value: number }[], extra: { label: string, value: number }[], common: { items: string[] }): SumRound {
  return { game: 'build', mode: 'sum', ask: 'fill', vars: { n: label }, total, label, tiles: shuffle([...parts, ...extra], r), ...common }
}

function mathsRound(spec: MathsSpec, game: GameKind, r: Rand, items: string[]): Round {
  const c = { items }
  const max = Math.max(10, spec.max ?? 20)
  const tables = spec.tables?.length ? spec.tables : [2, 3, 4, 5]
  const dens = spec.dens?.length ? spec.dens : [2, 4, 8]

  if (spec.skill === 'numbers') {
    if (game === 'build') {
      const n = int(r, Math.max(11, Math.floor(max / 5)), max - 1)
      const parts = [100, 10, 1].flatMap(p => Array.from({ length: Math.floor(n / p) % (p === 100 ? 100 : 10) }, () => p))
      // Too many ones make a long row: fives stand in for five of them.
      const ones = parts.filter(p => p === 1).length
      const tens = parts.filter(p => p === 10).length
      const pieces = [...parts.filter(p => p === 100), ...(tens >= 5 ? [50, ...Array(tens - 5).fill(10)] : Array(tens).fill(10)), ...(ones >= 5 ? [5, ...Array(ones - 5).fill(1)] : Array(ones).fill(1))] as number[]
      const face = (v: number) => ({ label: String(v), value: v })
      return sum(r, n, String(n), pieces.map(face), [face(10), face(1)], c)
    }
    if (game === 'sort') {
      const all = shuffle(range(1, max), r)
      return { game: 'sort', ask: 'sort', bins: ['even', 'odd'], cards: sortCards(r, all.filter(n => n % 2 === 0).map(String), all.filter(n => n % 2 === 1).map(String)), ...c }
    }
    if (game === 'catch') {
      const n = int(r, Math.floor(max * 0.3), Math.floor(max * 0.7))
      return { game: 'catch', ask: 'catchMore', vars: { n }, show: { label: `> ${n}` }, drops: drops(r, range(n + 1, max).map(String), range(1, n).map(String)), ...c }
    }
    return placeNumber(r, max, c)
  }

  if (spec.skill === 'add' || spec.skill === 'subtract') {
    const minus = spec.skill === 'subtract'
    const a = int(r, Math.ceil(max * 0.3), Math.floor(max * 0.6))
    const b = int(r, 2, Math.max(3, Math.floor(max * 0.4) - 1))
    const n = minus ? a : a + b
    if (game === 'build') {
      const x = int(r, 1, n - 2)
      const y = int(r, 1, n - x - 1)
      const face = (v: number) => ({ label: String(v), value: v })
      const parts = [x, y, n - x - y].filter(v => v > 0).map(face)
      return sum(r, n, String(n), parts, [face(int(r, 1, 5)), face(int(r, 1, 9))], c)
    }
    if (game === 'catch') {
      const expr = (k: number) => {
        if (minus) {
          const y = int(r, 1, Math.max(1, max - k))
          return `${k + y} − ${y}`
        }
        const x = int(r, 1, Math.max(1, k - 1))
        return `${x} + ${k - x}`
      }
      const near = [n - 2, n - 1, n + 1, n + 2, n + 3].filter(k => k > 1 && k <= max)
      return { game: 'catch', ask: 'catchEqual', vars: { n }, show: { label: `= ${n}` }, drops: drops(r, Array.from({ length: 12 }, () => expr(n)), Array.from({ length: 12 }, () => expr(pick(r, near)))), ...c }
    }
    if (game === 'balance') return balance(r, minus ? `${a + b} − ${b}` : `${a} + ${b}`, n, c)
    const { to, steps } = lineFor(max)
    const step = to / steps
    const value = step * int(r, 2, steps - 1)
    const y = step * int(r, 1, minus ? Math.max(1, (to - value) / step) : value / step - 1)
    const text = minus && value + y <= to ? `${value + y} − ${y}` : `${value - Math.min(y, value - step)} + ${Math.min(y, value - step)}`
    return { game: 'place', ask: 'placeSum', vars: { n: text }, show: { label: text }, from: 0, to, steps, value, label: String(value), ends: ['0', String(to)], ...c }
  }

  if (spec.skill === 'multiply' || spec.skill === 'divide') {
    const t = pick(r, tables)
    const k = int(r, 3, 9)
    const divide = spec.skill === 'divide'
    if (game === 'build' && !divide) {
      // t × k made of smaller groups of t: t×5 and t×2 are t×7.
      const x = int(r, 1, k - 1)
      const face = (m: number) => ({ label: `${t}×${m}`, value: t * m })
      return sum(r, t * k, `${t}×${k}`, [face(x), face(k - x)], shuffle(range(1, 6).filter(m => m !== x && m !== k - x), r).slice(0, 3).map(face), c)
    }
    if (game === 'sort') {
      const yes = range(2, 10).map(m => String(t * m))
      const no = range(t + 1, t * 10).filter(n => n % t).map(String)
      return { game: 'sort', ask: divide ? 'sortDivides' : 'sortMultiples', vars: { n: t }, bins: ['yes', 'no'], cards: sortCards(r, yes, no), ...c }
    }
    if (game === 'balance') return balance(r, divide ? `${t * k} ÷ ${t}` : `${t} × ${k}`, divide ? k : t * k, c)
    if (divide) {
      const ok = range(2, 9).map(m => `${k * m} ÷ ${m}`)
      const no = range(2, 9).flatMap(m => [k - 1, k + 1, k + 2].map(q => `${q * m} ÷ ${m}`))
      return { game: 'catch', ask: 'catchEqual', vars: { n: k }, show: { label: `= ${k}` }, drops: drops(r, ok, no), ...c }
    }
    return { game: 'catch', ask: 'catchMultiples', vars: { n: t }, show: { label: `${t} × ?` }, drops: drops(r, range(2, 10).map(m => String(t * m)), range(t + 1, t * 10).filter(n => n % t).map(String)), ...c }
  }

  // Fractions, in whole numbers of a common unit so sums are exact.
  const unit = dens.reduce((n, d) => (n * d) / gcd(n, d), 1)
  const face = (d: number) => ({ label: frac(1, d), value: unit / d })
  if (game === 'build') {
    const d = Math.max(...dens)
    const n = int(r, 2, d - 1)
    const total = (unit / d) * n
    // Longest pieces first, then the rest.
    const parts: { label: string, value: number }[] = []
    let left = total
    for (const x of [...dens].sort(() => r() - 0.5).sort((a, b) => a - b)) {
      while (left >= unit / x && (x === d || r() < 0.75)) {
        parts.push(face(x))
        left -= unit / x
      }
    }
    return sum(r, total, frac(n / gcd(n, d), d / gcd(n, d)), parts, [face(pick(r, dens)), face(pick(r, dens))], c)
  }
  if (game === 'place') {
    const d = pick(r, dens.filter(x => x > 2).length ? dens.filter(x => x > 2) : dens)
    const n = int(r, 1, d - 1)
    return { game: 'place', ask: 'place', vars: { n: frac(n, d) }, show: { label: frac(n, d) }, from: 0, to: 1, steps: Math.max(...dens), value: n / d, label: frac(n, d), ends: ['0', '1'], ...c }
  }
  const all = [...new Set([...dens, 3, 5, 6, 8])].flatMap(d => range(1, d - 1).map(n => [n, d] as const))
  if (game === 'sort') {
    return { game: 'sort', ask: 'sort', bins: ['lessHalf', 'moreHalf'], cards: sortCards(r, all.filter(([n, d]) => n * 2 < d).map(([n, d]) => frac(n, d)), all.filter(([n, d]) => n * 2 > d).map(([n, d]) => frac(n, d))), ...c }
  }
  const [n, d] = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]] as const)
  return {
    game: 'catch', ask: 'catchFraction', vars: { n: frac(n, d) }, show: { label: frac(n, d) },
    drops: drops(r, [2, 3, 4, 5].map(k => frac(n * k, d * k)), all.filter(([a, b]) => a * d !== n * b).map(([a, b]) => frac(a, b))), ...c
  }
}

/** The right cards of pairs, not simply next to their left ones. */
function mixed<T extends { of: number }>(cards: T[], r: Rand): T[] {
  let out = shuffle(cards, r)
  for (let k = 0; k < 4 && out.every((c, i) => c.of === i); k++) out = shuffle(cards, r)
  return out
}

// ---------- Words ----------

/** What making rounds needs: the learner's own language, and on a language course the one taught (else '') with every word that exists. */
export interface WordContext { lang: TaughtLang | '', own: 'uz' | 'ru' | 'en', pool: Word[] }
const formOf = (w: Word, x: WordContext) => w.forms[x.lang] ?? ''
const say = (w: Word, x: WordContext): Say => ({ text: wordText(w, x.lang), lang: x.lang })
/** The learner's language, or another when that is the one being taught. */
const meaningLang = (x: WordContext) => (x.own !== x.lang ? x.own : x.lang === 'uz' ? 'ru' : 'uz')
const wordItem = (w: Word) => `w:${w.key}`
/** The word as it is written: nouns with their article, with the reading underneath where a language has one. */
const face = (w: Word, x: WordContext): Face => {
  const reading = w.notes[x.lang]?.reading
  return { label: wordText(w, x.lang), ...(reading ? { sub: reading } : {}) }
}
/** The word's picture, if it has one. */
export const pictureOf = (w: Pick<Word, 'emoji' | 'image'>): Pick<Face, 'emoji' | 'image'> => (w.image ? { image: w.image } : w.emoji ? { emoji: w.emoji } : {})
const pictured = (w: Pick<Word, 'emoji' | 'image'>) => !!(w.image || w.emoji)
/** A word by its picture alone, or by its meaning when it has none. */
const pictureFace = (w: Word, x: WordContext): Face => (pictured(w) ? { label: '', ...pictureOf(w) } : { label: meaning(w, x) })
const meaning = (w: Word, x: WordContext) => w.forms[meaningLang(x)]
const letters = (s: string) => [...s.normalize('NFC')]

export function meetRound(words: Word[], x: WordContext): MeetRound {
  return { game: 'meet', ask: 'meet', items: words.map(wordItem), cards: words.map(w => ({ ...face(w, x), ...pictureOf(w), meaning: meaning(w, x), say: say(w, x) })) }
}

export function wordRound(words: Word[], game: GameKind, x: WordContext, r: Rand, sortBy?: 'category' | 'article'): Round {
  const own = shuffle(words, r)
  const target = own[0]!
  const itemOf = (w: Word) => (words.includes(w) ? wordItem(w) : '')
  // Two words in play never share a picture, a spelling or a meaning: both would be right.
  const alike = (a: Word, b: Word) => a.key === b.key || (pictured(a) && (a.image || a.emoji) === (b.image || b.emoji)) || formOf(a, x) === formOf(b, x) || meaning(a, x) === meaning(b, x)
  const apart = (list: Word[], not: Word[] = []) => list.reduce<Word[]>((kept, w) => (formOf(w, x) && ![...not, ...kept].some(k => alike(k, w)) ? [...kept, w] : kept), [])
  const others = (n: number, not: Word[]) => apart(shuffle([...words, ...x.pool], r), not).slice(0, n)

  if (game === 'sort') {
    const articles = languageOf(x.lang).articles
    if (sortBy === 'article' && articles) {
      const articleOf = (w: Word) => w.notes[x.lang]?.article
      const used = articles.filter(a => own.some(w => articleOf(w) === a)).slice(0, 3)
      // German always offers all three: a missing basket would give the answer away.
      const bins = articles.length === 3 ? articles : used
      const cards = own.filter(w => bins.includes(articleOf(w) ?? '')).slice(0, 6)
      if (cards.length >= 3 && bins.length >= 2) return { game: 'sort', ask: 'sortArticle', vars: { n: bins.join(', ') }, items: cards.map(wordItem), bins: bins.map(b => `=${b}`), cards: cards.map(w => ({ label: formOf(w, x), ...pictureOf(w), bin: bins.indexOf(articleOf(w)!) })) }
    } else {
      const mine = own.filter(w => w.category === target.category).slice(0, 3)
      const cats = [...new Set(x.pool.map(w => w.category))].filter(k => k !== target.category && x.pool.filter(w => w.category === k).length >= 3)
      if (cats.length) {
        const cat = pick(r, cats)
        const cards = shuffle([...mine, ...shuffle(x.pool.filter(w => w.category === cat), r).slice(0, 3)], r)
        return { game: 'sort', ask: 'sort', items: cards.map(itemOf), bins: [`cat.${target.category}`, `cat.${cat}`], cards: cards.map(w => ({ ...face(w, x), bin: w.category === target.category ? 0 : 1 })) }
      }
    }
  }
  if (game === 'build') {
    const text = formOf(target, x)
    // One-character Chinese words have nothing to build, and joined scripts fall apart into letters.
    if (!languageOf(x.lang).whole && letters(text).length >= 2 && letters(text).length <= 12) {
      const parts = letters(text)
      const extra = others(12, [target]).flatMap(w => letters(formOf(w, x))).filter(l => /\p{L}/u.test(l) && !parts.includes(l)).slice(0, parts.length < 4 ? 3 : 2)
      return {
        game: 'build', mode: 'order', ask: 'spell', vars: { n: meaning(target, x) }, items: [wordItem(target)], join: '', answer: parts, tiles: shuffle([...parts, ...extra], r),
        show: { label: meaning(target, x), ...pictureOf(target) }, say: say(target, x)
      }
    }
  }
  if (game === 'catch') {
    const no = others(4, [target])
    // Half the time the word is given and pictures fall, half the time the other way round.
    if (r() < 0.5) {
      return {
        game: 'catch', ask: 'catchPicture', vars: { n: wordText(target, x.lang) }, show: face(target, x), say: say(target, x), items: [wordItem(target)],
        drops: shuffle([target, target, target].map(w => ({ ...pictureFace(w, x), ok: true })).concat(no.map(w => ({ ...pictureFace(w, x), ok: false }))), r)
      }
    }
    return {
      game: 'catch', ask: 'catchWord', vars: { n: meaning(target, x) }, show: pictureFace(target, x), say: say(target, x), items: [wordItem(target)],
      drops: shuffle([target, target].map(w => ({ ...face(w, x), ok: true })).concat(no.map(w => ({ ...face(w, x), ok: false }))), r)
    }
  }
  const mine = apart(own).slice(0, 4)
  const four = [...mine, ...others(4 - mine.length, mine)]
  return {
    game: 'pairs', ask: 'pairs', items: four.map(itemOf), left: four.map(w => pictureFace(w, x)),
    right: mixed(four.map((w, of) => ({ ...face(w, x), of, say: say(w, x) })), r)
  }
}

const lastMark = /[.?!。？！।؟]$/
/** A sentence as it is written and said: without the spaces its words are typed with, where the language has none. */
export const sentenceText = (text: string, lang: TaughtLang) => text.replace(lastMark, '').split(' ').join(languageOf(lang).joined ? '' : ' ')
function sentenceRound(s: SentencesSpec['items'][number], x: WordContext, r: Rand, items: string[]): SpellRound {
  // Languages written without spaces have them here between words, and are shown and built without them.
  const { joined, rtl } = languageOf(x.lang)
  const clean = s.text.replace(lastMark, '')
  const parts = clean.split(' ')
  const extra = shuffle(x.pool, r).map(w => formOf(w, x)).filter(w => w && !w.includes(' ') && !parts.includes(w)).slice(0, 2)
  const join = joined ? '' : ' '
  return {
    game: 'build', mode: 'order', ask: 'sentence', items, join, answer: parts, tiles: shuffle([...parts, ...extra], r), ...(rtl ? { rtl } : {}),
    show: { label: s.meaning[meaningLang(x)] || s.meaning.uz, ...(s.sub ? { sub: s.sub } : {}) }, say: { text: sentenceText(s.text, x.lang), lang: x.lang }
  }
}

const inOwn = (t: Localized, x: WordContext) => t[x.own] || t.uz

/** Up to four pairs of an exercise, the next ones each time. */
function matchRound(items: MatchSpec['items'], i: number, x: WordContext, r: Rand, review: string[]): PairsRound {
  const four = Array.from({ length: Math.min(4, items.length) }, (_, k) => items[(i * 4 + k) % items.length]!)
  return {
    game: 'pairs', ask: 'match', items: review, left: four.map(p => ({ label: inOwn(p.left, x), ...(p.emoji ? { emoji: p.emoji } : {}) })),
    right: mixed(four.map((p, of) => ({ label: inOwn(p.right, x), of })), r)
  }
}
/** Sorting into the groups, and catching what belongs to one of them, by turns. */
function groupsRound(spec: GroupsSpec, i: number, x: WordContext, r: Rand, items: string[]): Round {
  const cards = spec.groups.flatMap((g, bin) => shuffle(g.items, r).map(t => ({ label: inOwn(t, x), bin })))
  if (i % 2) {
    const bin = i >> 1 < spec.groups.length ? i >> 1 : int(r, 0, spec.groups.length - 1)
    return { game: 'catch', ask: 'catchGroup', vars: { n: inOwn(spec.groups[bin]!.name, x) }, items, drops: shuffle([...cards.filter(c => c.bin === bin).slice(0, 4), ...cards.filter(c => c.bin !== bin).slice(0, 5)].map(c => ({ label: c.label, ok: c.bin === bin })), r) }
  }
  // Every basket gets something.
  const some = spec.groups.flatMap((_, bin) => cards.filter(c => c.bin === bin).slice(0, spec.groups.length > 2 ? 3 : 4))
  return { game: 'sort', ask: 'sort', items, bins: spec.groups.map(g => `=${inOwn(g.name, x)}`), cards: shuffle(some, r) }
}

export interface LevelSource { id: number, spec: GameSpec }

/** A few rounds of one level. `fresh`: the learner has not played it, so its new words come first. */
export function makeRounds(level: LevelSource, count: number, r: Rand, x: WordContext | null, opts: { fresh?: boolean, siblings?: LevelSource[] } = {}): Round[] {
  const { spec } = level
  if (spec.type === 'mix') {
    const from = shuffle((opts.siblings ?? []).filter(l => l.spec.type !== 'mix'), r)
    if (!from.length) return []
    return Array.from({ length: count }, (_, i) => makeRounds(from[i % from.length]!, 1, r, x)[0]).filter((q): q is Round => !!q)
  }
  if (spec.type === 'set') {
    // One round comes from any of them; a whole lesson plays them in order, two rounds or more each.
    if (count === 1) return makeRounds({ id: level.id, spec: pick(r, spec.items) }, 1, r, x)
    const each = Math.max(2, Math.ceil(count / spec.items.length))
    return spec.items.flatMap(item => makeRounds({ id: level.id, spec: item }, each, r, x, { fresh: opts.fresh }))
  }
  if (spec.type === 'maths') {
    const games = spec.games.filter(g => SKILL_GAMES[spec.skill].includes(g))
    const use = games.length ? games : SKILL_GAMES[spec.skill]
    const start = int(r, 0, use.length - 1)
    return noRepeats(count, i => mathsRound(spec, use[(start + i) % use.length]!, r, [`l:${level.id}`]))
  }
  if (!x) return []
  if (spec.type === 'sentences') {
    const all = shuffle(spec.items, r)
    return Array.from({ length: Math.min(count, all.length) }, (_, i) => sentenceRound(all[i]!, x, r, [`l:${level.id}`]))
  }
  // A single round, as in a review, takes any part of the exercise.
  const from = count === 1 ? int(r, 0, 11) : 0
  if (spec.type === 'match') return Array.from({ length: Math.min(count, Math.max(2, Math.ceil(spec.items.length / 4))) }, (_, i) => matchRound(spec.items, from + i, x, r, [`l:${level.id}`]))
  if (spec.type === 'groups') return Array.from({ length: Math.min(count, 4) }, (_, i) => groupsRound(spec, from + i, x, r, [`l:${level.id}`]))
  const words = spec.words.flatMap(k => x.pool.find(w => w.key === k) ?? []).filter(w => formOf(w, x))
  if (!words.length) return []
  const games = spec.games.filter(g => WORD_GAMES.includes(g))
  const use = games.length ? games : WORD_GAMES.slice(0, 3)
  const scored = noRepeats(count, (i) => {
    // Turn the list so each round leads with another word.
    const game = opts.fresh ? use[i % use.length]! : pick(r, use)
    const lead = game === 'pairs' || game === 'sort' ? words : [words[i % words.length]!]
    return wordRound(lead, game, x, r, spec.sortBy)
  })
  return opts.fresh ? [meetRound(words, x), ...scored] : scored
}

/** Makes rounds, trying again a few times when one comes out the same as an earlier one. */
function noRepeats(count: number, make: (i: number) => Round): Round[] {
  const seen = new Set<string>()
  return Array.from({ length: count }, (_, i) => {
    let q = make(i)
    for (let k = 0; k < 5 && seen.has(sig(q)); k++) q = make(i)
    seen.add(sig(q))
    return q
  })
}
const sig = (q: Round) => JSON.stringify([q.game, q.ask, q.vars, q.show, q.game === 'balance' ? q.left : null])
