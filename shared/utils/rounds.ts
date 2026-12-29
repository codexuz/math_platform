/**
 * The exercises of a level. A level says what it practises (`GameSpec`: a maths skill, some words, some
 * sentences, several of these, or a mix of its unit); `makeRounds` turns that into rounds, and `isRight` checks a
 * learner's move. The server makes and checks rounds and the app plays them, so both use this file.
 * It is pure (its only import is the list of languages); covered by tests/rounds.test.ts.
 *
 * A round is one question on one screen: choose, mark, match, listen, fill a gap, put in order or
 * write. Every round carries the full right statement (`note`) to read once it is answered.
 * No round has a clock or lives.
 */
import type { Localized } from './bank'
import { isTaughtLang, languageOf, type TaughtLang } from './languages'

/** From recognising the answer to producing it: rounds of a lesson go in this order. */
export const GAME_KINDS = ['choose', 'truefalse', 'pairs', 'listen', 'select', 'sort', 'gap', 'order', 'write'] as const
export type GameKind = typeof GAME_KINDS[number]
export const MATHS_SKILLS = ['numbers', 'add', 'subtract', 'multiply', 'divide', 'fractions'] as const
export type MathsSkill = typeof MATHS_SKILLS[number]

/** The exercises that can practise each maths skill. */
export const SKILL_GAMES: Record<MathsSkill, GameKind[]> = {
  numbers: ['choose', 'truefalse', 'sort', 'order', 'write'],
  add: ['choose', 'truefalse', 'select', 'write'],
  subtract: ['choose', 'truefalse', 'select', 'write'],
  multiply: ['choose', 'truefalse', 'select', 'sort', 'write'],
  divide: ['choose', 'truefalse', 'select', 'sort', 'write'],
  fractions: ['choose', 'truefalse', 'select', 'sort', 'order', 'write']
}
export const WORD_GAMES: GameKind[] = ['choose', 'truefalse', 'pairs', 'listen', 'sort', 'gap', 'write']
/** What practises the words of a lesson, or words that are due, when no one chose. */
export const WORD_PRACTICE: GameKind[] = ['choose', 'pairs', 'listen', 'gap', 'write']
/** The kinds in use before this version, in saved courses and backup files, and what does their work now. */
const FORMER: Record<string, GameKind[]> = { build: ['write', 'order', 'gap', 'listen'], catch: ['choose', 'select'], place: ['write', 'truefalse'], balance: ['write', 'truefalse'] }
/** A stored list of kinds as the kinds of today that can practise the same thing; all of them when none is left. */
export function gamesNow(stored: unknown, can: GameKind[]): GameKind[] {
  const list = (Array.isArray(stored) ? stored : []).flatMap(g => FORMER[g as string] ?? [g as GameKind])
  const kept = can.filter(g => list.includes(g))
  return kept.length ? kept : [...can]
}

/** What a word is about: "sort" puts words into groups by it (named in the app's `bins.cat` texts). */
export const WORD_GROUPS = ['animals', 'food', 'family', 'school', 'nature', 'transport', 'body', 'clothes', 'colours', 'numbers', 'people', 'actions', 'time', 'sport', 'other'] as const
/** A word in the learners' three languages, and in any others that are taught (by code). */
export type WordForms = { uz: string, ru: string, en: string } & Partial<Record<TaughtLang, string>>
/** What a language adds to a word: the article of a noun, how the word is read, and what helps to remember it (in the learner's language). */
export interface WordNote { article?: string, reading?: string, related?: string, hint?: Partial<Localized> }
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

/** A stored spec as its list of exercises. */
export const activitiesOf = (spec: GameSpec | null | undefined): Activity[] => (!spec || spec.type === 'mix' ? [] : spec.type === 'set' ? spec.items : [spec])
export const specOf = (items: Activity[]): GameSpec | null => (items.length > 1 ? { type: 'set', items } : items[0] ?? null)

/** Something on a card: a word, a number, an expression with fractions in it ("3/4 > 1/2") or a picture (an uploaded one, else an emoji). */
export interface Face { label: string, emoji?: string, image?: string, sub?: string }
/** Something to hear. The server adds the address of its recording; without one nothing plays. */
export interface Say { text: string, lang: TaughtLang, url?: string }
interface Common {
  /** What to do: a key of the app's `ask` texts, with its values. */
  ask: string
  vars?: Record<string, string | number>
  /** What the question is about, on a card over the answers. `____` in it is the gap. */
  show?: Face
  /** Heard when the round opens, */
  say?: Say
  /** or only once it is answered, where hearing it would give the answer away. */
  said?: Say
  /** The full right statement, to read after answering: "7 + 8 = 15", "der Hund — it". */
  note?: string
  /** Review items the round practises; for pairs and word sorting, one per card in order ('' for a card that is only there to fill the round). */
  items: string[]
}
/** New words, seen and heard before they are practised. Not scored. */
export interface MeetRound extends Common { game: 'meet', cards: (Face & { meaning: string, say: Say, example?: string, exampleMeaning?: string, hint?: string })[] }
/** One right answer. With `audio`, the question is what is heard. `quiet` is asked instead where there is no recording. */
export interface ChooseRound extends Common { game: 'choose', options: Face[], right: number, audio?: true, quiet?: Round }
/** Is what the card says true? */
export interface TrueFalseRound extends Common { game: 'truefalse', right: boolean }
/** Every right answer has to be marked, and no other. */
export interface SelectRound extends Common { game: 'select', options: Face[], right: number[] }
/** Match each left card with its right one. */
export interface PairsRound extends Common { game: 'pairs', left: Face[], right: (Face & { of: number, say?: Say })[] }
/** Put each card in its group. A group is named by a key of the app's `bins` texts, or by its own name after "=". */
export interface SortRound extends Common { game: 'sort', bins: string[], cards: (Face & { bin: number })[] }
/** Put words into a sentence, or numbers from the smallest. */
export interface OrderRound extends Common { game: 'order', tiles: string[], answer: string[], join: string, rtl?: true }
/** Type the answer: a number (any way of writing it), or a word or sentence. */
export interface WriteRound extends Common { game: 'write', answers: string[], number?: true, lang?: TaughtLang, audio?: true, quiet?: Round }
export type Round = MeetRound | ChooseRound | TrueFalseRound | SelectRound | PairsRound | SortRound | OrderRound | WriteRound
/** A move: the option (1 or 0 for true or false); options or tiles by number; the group of each card; `[left, right]` tries; or what was typed. */
export type Move = number | string | number[] | [number, number][]

export const ROUNDS_PER_LEVEL = 7
export const REVIEW_ROUNDS = 2
type Rand = () => number

// ---------- Checking ----------

const list = (m: Move | null | undefined): number[] => (Array.isArray(m) && m.every(x => typeof x === 'number') ? m as number[] : [])
const distinct = (a: number[]) => new Set(a).size === a.length

// Quote marks stand as codes here and below: bare ones in a pattern hide the exports after them from Nuxt's auto-imports.
/** Letters, digits and single spaces only: capitals, the kind of apostrophe and the marks around words do not make an answer wrong. */
export const plain = (s: string) => s.normalize('NFC').toLowerCase().replace(/[ʻʼ‘’\x60´′]/g, '\x27').replace(/[.,!?;:…\x22«»“”„()¿¡。！？，、؟]/g, ' ').replace(/\s+/g, ' ').trim()
/** A number however it is written: 12, 1,5, 3/4, 1 1/2. Null for anything else. */
export function numberOf(s: string): number | null {
  const m = /^(-?)(?:(\d+) )?(\d+)(?:\/(\d+)|[.,](\d+))?$/.exec(s.trim().replace(/−/g, '-').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' '))
  if (!m || (m[2] && !m[4]) || Number(m[4] ?? 1) === 0) return null
  const n = m[4] ? Number(m[2] ?? 0) + Number(m[3]) / Number(m[4]) : Number(`${m[3]}.${m[5] ?? 0}`)
  return m[1] ? -n : n
}
function written(round: WriteRound, given: string): boolean {
  if (round.number) {
    const n = numberOf(given)
    return n !== null && round.answers.some(a => Math.abs(numberOf(a)! - n) < 1e-9)
  }
  const tidy = (s: string) => (round.lang && languageOf(round.lang).joined ? plain(s).replace(/ /g, '') : plain(s))
  return round.answers.some(a => tidy(a) === tidy(given))
}

/** Whether each card of the round was right at the first try (one value for rounds with one answer). */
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
    case 'choose': return [move === round.right]
    case 'truefalse': return [move === Number(round.right)]
    case 'select': {
      const m = list(move)
      return [distinct(m) && m.length === round.right.length && round.right.every(i => m.includes(i))]
    }
    case 'order': {
      const m = list(move)
      return [m.length > 0 && distinct(m) && m.every(i => i in round.tiles) && m.map(i => round.tiles[i]).join(round.join) === round.answer.join(round.join)]
    }
    case 'write': return [typeof move === 'string' && written(round, move)]
    default: return [false]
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
const frac = (n: number, d: number) => `${n}/${d}`

const range = (lo: number, hi: number) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i)
/** Two groups of three cards each. */
function sortCards(r: Rand, yes: string[], no: string[]) {
  return shuffle([
    ...shuffle([...new Set(yes)], r).slice(0, 3).map(label => ({ label, bin: 0 })),
    ...shuffle([...new Set(no)], r).slice(0, 3).map(label => ({ label, bin: 1 }))
  ], r)
}
/** The right answer among three others. */
function options(r: Rand, right: string, wrong: string[]) {
  const all = shuffle([right, ...[...new Set(wrong)].filter(w => w !== right).slice(0, 3)], r)
  return { options: all.map(label => ({ label })), right: all.indexOf(right) }
}
/** Two or three right answers among five. */
function several(r: Rand, yes: string[], no: string[]) {
  const good = shuffle([...new Set(yes)], r).slice(0, int(r, 2, 3))
  const bad = shuffle([...new Set(no)].filter(x => !yes.includes(x)), r).slice(0, 5 - good.length)
  const all = shuffle([...good, ...bad], r)
  return { options: all.map(label => ({ label })), right: all.flatMap((x, i) => (good.includes(x) ? [i] : [])) }
}
/** Numbers a learner gets by a usual slip: one off, a ten off, the digits swapped, and the slips of the sum itself. */
function slips(r: Rand, n: number, own: number[] = []) {
  const swapped = n > 9 && n < 100 ? [Number([...String(n)].reverse().join(''))] : []
  const first = shuffle([...new Set([...own, ...swapped])].filter(x => x > 0 && x !== n), r)
  const rest = shuffle([n - 1, n + 1, n + 2, n + 10, ...(n > 10 ? [n - 10] : [])].filter(x => x > 0), r)
  return [...first.slice(0, 2), ...rest, ...first.slice(2)].map(String)
}
/** "7 + ? = 15" with its answer: any one number of a true statement hidden. */
function hidden(r: Rand, parts: string[], places: number[]): { show: Face, answer: string } {
  const i = pick(r, places)
  return { show: { label: parts.map((p, k) => (k === i ? '?' : p)).join(' ') }, answer: parts[i]! }
}

function mathsRound(spec: MathsSpec, game: GameKind, r: Rand, items: string[]): Round {
  const c = { items }
  const max = Math.max(10, spec.max ?? 20)
  const tables = spec.tables?.length ? spec.tables : [2, 3, 4, 5]
  const dens = spec.dens?.length ? spec.dens : [2, 4, 8]
  /** A statement that is true or not, about two amounts. */
  const compare = (a: string, x: number, b: string, y: number): TrueFalseRound => {
    const sign = x > y ? '>' : x < y ? '<' : '='
    const said = r() < 0.5 ? sign : pick(r, ['>', '<', '='].filter(k => k !== sign))
    return { game: 'truefalse', ask: 'truefalse', show: { label: `${a} ${said} ${b}` }, right: said === sign, note: `${a} ${sign} ${b}`, ...c }
  }
  const claim = (left: string, n: number, wrong: string): TrueFalseRound => {
    const right = r() < 0.5
    return { game: 'truefalse', ask: 'truefalse', show: { label: `${left} = ${right ? n : wrong}` }, right, note: `${left} = ${n}`, ...c }
  }
  const ascending = (list: { label: string, value: number }[]): OrderRound => {
    const answer = [...list].sort((a, b) => a.value - b.value).map(x => x.label)
    let tiles = shuffle(answer, r)
    if (tiles.join() === answer.join()) tiles = [...answer].reverse()
    return { game: 'order', ask: 'ascending', tiles, answer, join: ' < ', note: answer.join(' < '), ...c }
  }

  if (spec.skill === 'numbers') {
    if (game === 'sort') {
      const all = shuffle(range(1, max), r)
      return { game: 'sort', ask: 'sort', bins: ['even', 'odd'], cards: sortCards(r, all.filter(n => n % 2 === 0).map(String), all.filter(n => n % 2 === 1).map(String)), ...c }
    }
    if (game === 'truefalse') {
      const a = int(r, 1, max - 1)
      const swapped = Number([...String(a)].reverse().join(''))
      const b = a > 9 && swapped > 9 && swapped !== a && swapped <= max && r() < 0.5 ? swapped : Math.min(max, Math.max(1, a + pick(r, [-3, -1, 1, 2, 5])))
      return compare(String(a), a, String(b), b)
    }
    if (game === 'order') return ascending(shuffle(range(1, max), r).slice(0, 5).map(value => ({ label: String(value), value })))
    if (game === 'write') {
      const step = pick(r, [1, 2, 3, 5, 10].filter(k => k * 4 < max))
      const from = int(r, 0, max - step * 4)
      const row = range(0, 4).map(k => from + step * k)
      if (r() < 0.4) row.reverse()
      const q = hidden(r, row.map(String), [2, 3, 4])
      return { game: 'write', ask: 'sequence', show: { label: q.show.label.split(' ').join(', ') }, answers: [q.answer], number: true, note: row.join(', '), ...c }
    }
    if (max > 10 && r() < 0.6) {
      const n = int(r, 11, max - 1)
      const [h, t, o] = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]
      const turned = [h * 100 + o * 10 + t, t * 100 + h * 10 + o, h * 10 + t + o, (h + t) * 10 + o].filter(x => x > 0)
      return { game: 'choose', ask: h ? 'placeValue3' : 'placeValue', vars: h ? { h, t, o } : { t, o }, ...options(r, String(n), slips(r, n, turned)), note: [h * 100, t * 10, o].filter(Boolean).join(' + ') + ` = ${n}`, ...c }
    }
    const four = shuffle(range(Math.max(1, Math.floor(max * 0.3)), max), r).slice(0, 4)
    const top = Math.max(...four)
    return { game: 'choose', ask: 'biggest', ...options(r, String(top), four.map(String)), ...c }
  }

  if (spec.skill === 'add' || spec.skill === 'subtract') {
    const minus = spec.skill === 'subtract'
    const a = int(r, Math.ceil(max * 0.3), Math.floor(max * 0.6))
    const b = int(r, 2, Math.max(3, Math.floor(max * 0.4) - 1))
    // a + b = n, or n − b = a.
    const n = a + b
    const [left, value] = minus ? [`${n} − ${b}`, a] : [`${a} + ${b}`, n]
    if (game === 'select') {
      const expr = (k: number) => {
        if (minus) {
          const y = int(r, 1, Math.max(1, max - k))
          return `${k + y} − ${y}`
        }
        const x = int(r, 1, Math.max(1, k - 1))
        return `${x} + ${k - x}`
      }
      const near = [value - 2, value - 1, value + 1, value + 2].filter(k => k > 1 && k <= max)
      return { game: 'select', ask: 'selectEqual', vars: { n: value }, ...several(r, Array.from({ length: 14 }, () => expr(value)), Array.from({ length: 14 }, () => expr(pick(r, near)))), ...c }
    }
    if (game === 'truefalse') return claim(left, value, slips(r, value)[0]!)
    if (game === 'write') {
      if (!minus && r() < 0.35) {
        // The same amount on both sides: "8 + 5 = ? + 3".
        const d = int(r, 1, n - 1)
        return { game: 'write', ask: 'missing', show: { label: `${left} = ? + ${d}` }, answers: [String(n - d)], number: true, note: `${left} = ${n - d} + ${d}`, ...c }
      }
      const parts = minus ? [String(n), '−', String(b), '=', String(a)] : [String(a), '+', String(b), '=', String(n)]
      const q = hidden(r, parts, [0, 2, 4])
      return { game: 'write', ask: 'missing', show: q.show, answers: [q.answer], number: true, note: parts.join(' '), ...c }
    }
    return { game: 'choose', ask: 'result', show: { label: `${left} = ?` }, ...options(r, String(value), slips(r, value, [minus ? n + b : Math.abs(a - b)])), note: `${left} = ${value}`, ...c }
  }

  if (spec.skill === 'multiply' || spec.skill === 'divide') {
    const t = pick(r, tables)
    const k = int(r, 3, 9)
    const divide = spec.skill === 'divide'
    const [left, value] = divide ? [`${t * k} ÷ ${t}`, k] : [`${t} × ${k}`, t * k]
    const others = range(t + 1, t * 10).filter(n => n % t).map(String)
    if (game === 'sort') return { game: 'sort', ask: divide ? 'sortDivides' : 'sortMultiples', vars: { n: t }, bins: ['yes', 'no'], cards: sortCards(r, range(2, 10).map(m => String(t * m)), others), ...c }
    if (game === 'select') {
      if (!divide) return { game: 'select', ask: 'selectMultiples', vars: { n: t }, ...several(r, range(2, 10).map(m => String(t * m)), others), ...c }
      return { game: 'select', ask: 'selectEqual', vars: { n: k }, ...several(r, range(2, 9).map(m => `${k * m} ÷ ${m}`), range(2, 9).flatMap(m => [k - 1, k + 1].map(q => `${q * m} ÷ ${m}`))), ...c }
    }
    const near = divide ? [k - 1, k + 1, t] : [t * (k - 1), t * (k + 1), (t + 1) * k, t + k]
    if (game === 'truefalse') return claim(left, value, slips(r, value, near)[0]!)
    if (game === 'write') {
      const parts = divide ? [String(t * k), '÷', String(t), '=', String(k)] : [String(t), '×', String(k), '=', String(t * k)]
      const q = hidden(r, parts, [0, 2, 4])
      return { game: 'write', ask: 'missing', show: q.show, answers: [q.answer], number: true, note: parts.join(' '), ...c }
    }
    return { game: 'choose', ask: 'result', show: { label: `${left} = ?` }, ...options(r, String(value), slips(r, value, near)), note: `${left} = ${value}`, ...c }
  }

  const all = [...new Set([...dens, 3, 5, 6, 8])].flatMap(d => range(1, d - 1).map(n => [n, d] as const))
  if (game === 'sort') {
    return { game: 'sort', ask: 'sort', bins: ['lessHalf', 'moreHalf'], cards: sortCards(r, all.filter(([n, d]) => n * 2 < d).map(([n, d]) => frac(n, d)), all.filter(([n, d]) => n * 2 > d).map(([n, d]) => frac(n, d))), ...c }
  }
  if (game === 'truefalse') {
    const [a, b] = shuffle(all, r)
    return compare(frac(...a!), a![0] / a![1], frac(...b!), b![0] / b![1])
  }
  if (game === 'order') {
    const some = shuffle(all, r).reduce<(readonly [number, number])[]>((kept, x) => (kept.length < 4 && !kept.some(k => k[0] * x[1] === x[0] * k[1]) ? [...kept, x] : kept), [])
    return ascending(some.map(([n, d]) => ({ label: frac(n, d), value: n / d })))
  }
  if (game === 'write') {
    const d = pick(r, dens)
    const n = int(r, 1, d - 1)
    // One part first, then as many as asked for.
    const part = int(r, 2, 9)
    const of = d * part
    const result = String(part * n)
    return { game: 'write', ask: 'missing', show: { label: `${frac(n, d)} × ${of} = ?` }, answers: [result], number: true, note: `${frac(n, d)} × ${of} = ${result}`, ...c }
  }
  const [n, d] = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]] as const)
  const equal = [2, 3, 4, 5].map(k => frac(n * k, d * k))
  const not = shuffle(all.filter(([a, b]) => a * d !== n * b).map(([a, b]) => frac(a, b)), r)
  if (game === 'select') return { game: 'select', ask: 'selectFraction', vars: { n: frac(n, d) }, ...several(r, equal, not), ...c }
  const right = pick(r, equal)
  return { game: 'choose', ask: 'equalFraction', show: { label: frac(n, d) }, ...options(r, right, [frac(d, n * 2), ...not]), note: `${frac(n, d)} = ${right}`, ...c }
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
const meaning = (w: Word, x: WordContext) => w.forms[meaningLang(x)]

export function meetRound(words: Word[], x: WordContext): MeetRound {
  return { game: 'meet', ask: 'meet', items: words.map(wordItem), cards: words.map((w) => {
    const example = w.example?.[x.lang]
    const means = w.example?.[meaningLang(x)]
    const hint = w.notes[x.lang]?.hint?.[meaningLang(x) as keyof Localized]
    return { ...face(w, x), ...pictureOf(w), meaning: meaning(w, x), say: say(w, x), ...(example ? { example, ...(means ? { exampleMeaning: means } : {}) } : {}), ...(hint ? { hint } : {}) }
  }) }
}

export function wordRound(words: Word[], game: GameKind, x: WordContext, r: Rand, sortBy?: 'category' | 'article', typing = true): Round {
  const own = shuffle(words, r)
  const target = own[0]!
  const itemOf = (w: Word) => (words.includes(w) ? wordItem(w) : '')
  // Two words in play never share a picture, a spelling or a meaning: both would be right.
  const alike = (a: Word, b: Word) => a.key === b.key || (pictured(a) && (a.image || a.emoji) === (b.image || b.emoji)) || formOf(a, x) === formOf(b, x) || meaning(a, x) === meaning(b, x)
  const apart = (list: Word[], not: Word[] = []) => list.reduce<Word[]>((kept, w) => (formOf(w, x) && ![...not, ...kept].some(k => alike(k, w)) ? [...kept, w] : kept), [])
  const others = (n: number, not: Word[]) => apart(shuffle([...words, ...x.pool], r), not).slice(0, n)

  const c = { items: [wordItem(target)] }
  const known = `${wordText(target, x.lang)} — ${meaning(target, x)}`
  const photo = target.image ? { image: target.image } : {}
  /** The word among three others, in the language taught. */
  const words4 = () => {
    const four = shuffle([target, ...others(3, [target])], r)
    return { options: four.map(w => face(w, x)), right: four.indexOf(target) }
  }
  const byMeaning = (): ChooseRound => ({ game: 'choose', ask: 'chooseWord', show: { label: meaning(target, x), ...photo }, said: say(target, x), note: known, ...words4(), ...c })

  if (game === 'sort') {
    const articles = languageOf(x.lang).articles
    if (sortBy === 'article' && articles) {
      const articleOf = (w: Word) => w.notes[x.lang]?.article
      const used = articles.filter(a => own.some(w => articleOf(w) === a)).slice(0, 3)
      // German always offers all three: a missing group would give the answer away.
      const bins = articles.length === 3 ? articles : used
      const cards = own.filter(w => bins.includes(articleOf(w) ?? '')).slice(0, 6)
      if (cards.length >= 3 && bins.length >= 2) return { game: 'sort', ask: 'sortArticle', items: cards.map(wordItem), bins: bins.map(b => `=${b}`), cards: cards.map(w => ({ label: formOf(w, x), sub: meaning(w, x), bin: bins.indexOf(articleOf(w)!) })) }
    } else {
      const mine = own.filter(w => w.category === target.category).slice(0, 3)
      const cats = [...new Set(x.pool.map(w => w.category))].filter(k => k !== target.category && x.pool.filter(w => w.category === k && formOf(w, x)).length >= 3)
      if (cats.length) {
        const cat = pick(r, cats)
        const cards = shuffle([...mine, ...shuffle(x.pool.filter(w => w.category === cat && formOf(w, x)), r).slice(0, 3)], r)
        return { game: 'sort', ask: 'sort', items: cards.map(itemOf), bins: [`cat.${target.category}`, `cat.${cat}`], cards: cards.map(w => ({ ...face(w, x), bin: w.category === target.category ? 0 : 1 })) }
      }
    }
  }
  if (game === 'pairs') {
    const mine = apart(own).slice(0, 5)
    const some = mine.length < 4 ? [...mine, ...others(4 - mine.length, mine)] : mine
    return {
      game: 'pairs', ask: 'pairs', items: some.map(itemOf), left: some.map(w => ({ label: meaning(w, x) })),
      right: mixed(some.map((w, of) => ({ ...face(w, x), of, say: say(w, x) })), r)
    }
  }
  if (game === 'truefalse') {
    const other = others(1, [target])[0]
    const right = !other || r() < 0.5
    return { game: 'truefalse', ask: 'means', show: { ...face(target, x), sub: meaning(right ? target : other, x) }, say: say(target, x), right, note: known, ...c }
  }
  if (game === 'gap') {
    const gap = gapIn(target.example?.[x.lang], formOf(target, x))
    if (gap) {
      const four = shuffle([target, ...others(3, [target])], r)
      const sub = target.example?.[meaningLang(x)]
      return { game: 'choose', ask: 'gap', show: { label: gap, ...(sub ? { sub } : {}) }, options: four.map(w => ({ label: formOf(w, x) })), right: four.indexOf(target), note: target.example![x.lang], ...c }
    }
  }
  const typed = canType(formOf(target, x))
  const answers = [...new Set([wordText(target, x.lang), formOf(target, x)])]
  if (game === 'listen') {
    if (typed && typing && r() < 0.4) return { game: 'write', ask: 'dictation', say: say(target, x), audio: true, answers, lang: x.lang as TaughtLang, note: known, quiet: byMeaning(), ...c }
    return { game: 'choose', ask: 'listen', say: say(target, x), audio: true, note: known, ...words4(), quiet: byMeaning(), ...c }
  }
  if (game === 'write' && typed) return { game: 'write', ask: 'writeWord', show: { label: meaning(target, x), ...photo }, said: say(target, x), answers, lang: x.lang as TaughtLang, note: known, ...c }
  // Half the time the meaning is given and the word is looked for, half the time the other way round.
  if (r() < 0.5) return byMeaning()
  const four = shuffle([target, ...others(3, [target])], r)
  return { game: 'choose', ask: 'chooseMeaning', show: face(target, x), say: say(target, x), options: four.map(w => ({ label: meaning(w, x) })), right: four.indexOf(target), note: known, ...c }
}
/** Latin and Cyrillic are on every phone here; other scripts need a keyboard many learners do not have. */
const canType = (text: string) => /^[\p{Script=Latin}\p{Script=Cyrillic}\p{P}\p{M}\d\s]+$/u.test(text)
export const GAP = '____'
/** A sentence with one of its words taken out; null when the word is not in it as it is. */
function gapIn(sentence: string | undefined, word: string): string | null {
  if (!sentence || !word) return null
  const at = sentence.toLowerCase().indexOf(word.toLowerCase())
  if (at < 0 || word.length === sentence.replace(lastMark, '').length) return null
  const [before, after] = [sentence.slice(0, at), sentence.slice(at + word.length)]
  // Part of a longer word is not the word; scripts without spaces have no such edges.
  if (/[a-zа-яё]/i.test(word) && (/[\p{L}\x27’‘-]$/u.test(before) || /^[\p{L}\x27’‘-]/u.test(after))) return null
  return `${before}${GAP}${after}`
}

const lastMark = /[.?!。？！।؟]$/
/** A sentence as it is written and said: without the spaces its words are typed with, where the language has none. */
export const sentenceText = (text: string, lang: TaughtLang) => text.replace(lastMark, '').split(' ').join(languageOf(lang).joined ? '' : ' ')
/** A sentence to put together, to fill in, or to write down from hearing. */
function sentenceRound(s: SentencesSpec['items'][number], kind: 'order' | 'gap' | 'listen', x: WordContext & { lang: TaughtLang }, r: Rand, items: string[], all: SentencesSpec['items']): Round {
  // Languages written without spaces have them here between words, and are shown and built without them.
  const { joined, rtl } = languageOf(x.lang)
  const clean = s.text.replace(lastMark, '')
  const parts = clean.split(' ')
  const join = joined ? '' : ' '
  const text = sentenceText(s.text, x.lang)
  const means = s.meaning[meaningLang(x)] || s.meaning.uz
  const voice: Say = { text, lang: x.lang }
  const strangers = [...new Set([...shuffle(all.flatMap(o => o.text.replace(lastMark, '').split(' ')), r), ...shuffle(x.pool, r).map(w => formOf(w, x)).filter(w => w && !w.includes(' '))])].filter(w => !parts.some(p => plain(p) === plain(w)))
  const c = { items, note: `${text} — ${means}` }
  const build = (): OrderRound => ({
    game: 'order', ask: 'sentence', join, answer: parts, tiles: shuffle([...parts, ...strangers.slice(0, 2)], r), ...(rtl ? { rtl } : {}),
    show: { label: means, ...(s.sub ? { sub: s.sub } : {}) }, said: voice, ...c
  })
  if (kind === 'gap' && strangers.length >= 2) {
    const long = parts.filter(p => p.length === Math.max(...parts.map(q => q.length)) || p.length > 3)
    // Not the first word when another will do: its capital letter would give it away.
    const word = pick(r, long.some(p => p !== parts[0]) ? long.filter(p => p !== parts[0]) : long)
    const at = parts.indexOf(word)
    return { game: 'choose', ask: 'gap', show: { label: parts.map((p, i) => (i === at ? GAP : p)).join(join), sub: means }, said: voice, ...options(r, word, strangers), ...c }
  }
  if (kind === 'listen' && canType(text)) return { game: 'write', ask: 'dictation', say: voice, audio: true, answers: [text], lang: x.lang, quiet: build(), ...c }
  return build()
}

const inOwn = (t: Localized, x: WordContext) => t[x.own] || t.uz

/** The pairs of an exercise by turns: up to four to match, then one to answer. */
function matchRound(items: MatchSpec['items'], i: number, x: WordContext, r: Rand, review: string[]): Round {
  const card = (l: Localized, emoji?: string): Face => ({ label: inOwn(l, x), ...(emoji ? { emoji } : {}) })
  if (i % 2) {
    const p = items[(i >> 1) % items.length]!
    const right = inOwn(p.right, x)
    return { game: 'choose', ask: 'chooseMatch', items: review, show: card(p.left, p.emoji), ...options(r, right, shuffle(items.map(o => inOwn(o.right, x)), r)), note: `${inOwn(p.left, x)} — ${right}` }
  }
  const four = Array.from({ length: Math.min(4, items.length) }, (_, k) => items[((i >> 1) * 4 + k) % items.length]!)
  return {
    game: 'pairs', ask: 'match', items: review, left: four.map(p => card(p.left, p.emoji)),
    right: mixed(four.map((p, of) => ({ label: inOwn(p.right, x), of })), r)
  }
}
/** Sorting into the groups, and marking what belongs to one of them, by turns. */
function groupsRound(spec: GroupsSpec, i: number, x: WordContext, r: Rand, items: string[]): Round {
  const cards = spec.groups.flatMap((g, bin) => shuffle(g.items, r).map(t => ({ label: inOwn(t, x), bin })))
  if (i % 2) {
    const bin = i >> 1 < spec.groups.length ? i >> 1 : int(r, 0, spec.groups.length - 1)
    const some = shuffle([...cards.filter(c => c.bin === bin).slice(0, 3), ...cards.filter(c => c.bin !== bin).slice(0, 3)], r)
    return { game: 'select', ask: 'selectGroup', vars: { n: inOwn(spec.groups[bin]!.name, x) }, items, options: some.map(c => ({ label: c.label })), right: some.flatMap((c, k) => (c.bin === bin ? [k] : [])) }
  }
  // Every group gets something.
  const some = spec.groups.flatMap((_, bin) => cards.filter(c => c.bin === bin).slice(0, spec.groups.length > 2 ? 2 : 3))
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
    const kinds = rising(gamesNow(spec.games, SKILL_GAMES[spec.skill]), count, r)
    return noRepeats(count, i => mathsRound(spec, kinds[i]!, r, [`l:${level.id}`]))
  }
  if (!x) return []
  if (spec.type === 'sentences') {
    if (!x.lang) return []
    const ctx = { ...x, lang: x.lang }
    const all = shuffle(spec.items, r)
    const kinds = ['order', 'gap', 'listen'] as const
    // A short list comes back in another way, so each sentence is met twice.
    return Array.from({ length: Math.min(count, all.length * 2) }, (_, i) => sentenceRound(all[i % all.length]!, count === 1 ? pick(r, kinds) : kinds[(i + Math.floor(i / all.length)) % 3]!, ctx, r, [`l:${level.id}`], spec.items))
  }
  // A single round, as in a review, takes any part of the exercise.
  const from = count === 1 ? int(r, 0, 11) : 0
  if (spec.type === 'match') return Array.from({ length: Math.min(count, Math.max(4, Math.ceil(spec.items.length / 4) * 2)) }, (_, i) => matchRound(spec.items, from + i, x, r, [`l:${level.id}`]))
  if (spec.type === 'groups') return Array.from({ length: Math.min(count, 4) }, (_, i) => groupsRound(spec, from + i, x, r, [`l:${level.id}`]))
  const words = spec.words.flatMap(k => x.pool.find(w => w.key === k) ?? []).filter(w => formOf(w, x))
  if (!words.length) return []
  const kinds = rising(gamesNow(spec.games, WORD_GAMES), count, r)
  const scored = noRepeats(count, (i) => {
    // Turn the list so each round leads with another word.
    const game = kinds[i]!
    const lead = game === 'pairs' || game === 'sort' ? words : [words[i % words.length]!]
    // What is heard is typed only where the teacher asks for typing at all.
    return wordRound(lead, game, x, r, spec.sortBy, gamesNow(spec.games, WORD_GAMES).includes('write'))
  })
  return opts.fresh ? [meetRound(words, x), ...scored] : scored
}

/** The kind of each round: those that ask to recognise an answer come before those that ask to produce it. */
function rising(games: GameKind[], count: number, r: Rand): GameKind[] {
  const from = count < games.length ? shuffle(games, r).slice(0, count) : Array.from({ length: count }, (_, i) => games[i % games.length]!)
  return GAME_KINDS.flatMap(g => from.filter(x => x === g))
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
const sig = (q: Round) => JSON.stringify([q.game, q.ask, q.vars, q.show, q.say?.text, q.show || q.say ? null : 'options' in q ? q.options : 'tiles' in q ? q.tiles : 'cards' in q ? q.cards : null])

/** The round to ask when a recording it needs does not exist. */
export function askable(q: Round): Round {
  if (!('quiet' in q) || !q.quiet) return q
  if (q.say?.url) {
    const { quiet: _, ...rest } = q
    return rest as Round
  }
  return q.quiet
}
