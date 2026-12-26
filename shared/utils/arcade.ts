/**
 * The games on the missions page: short rounds against the clock with what the learner's course
 * teaches. "Right or wrong" judges a sentence, a pair or a sum; "order" builds a sentence, or puts
 * the steps of a sum in order; "rain" and "speed" pick one of four; "sprint" types answers on a
 * keypad; tug of war pits two learners (or one and a bot) against each other with the same questions.
 *
 * The server makes a round and scores its moves, the site and the app play it, so all of them use
 * this file. It is pure; covered by tests/arcade.test.ts.
 */
import { languageOf, type TaughtLang } from './languages'
import { makeRounds, plain, shuffle, wordText, type MathsSpec, type SentencesSpec, type Word, type WordContext } from './rounds'

export const ARCADE_GAMES = ['swipe', 'order', 'steps', 'rain', 'speed', 'sprint'] as const
export type ArcadeGame = typeof ARCADE_GAMES[number]
/** What a finished round is kept under: a game, or tug of war. */
export type ArcadeKind = ArcadeGame | 'tug'
/** Seconds of a round; the rain goes on until its lives are lost. */
export const ARCADE_SECONDS: Record<ArcadeGame, number> = { swipe: 60, order: 90, steps: 90, rain: 0, speed: 60, sprint: 60 }
const ITEMS: Record<ArcadeGame, number> = { swipe: 40, order: 8, steps: 8, rain: 90, speed: 60, sprint: 60 }
export const ARCADE_LIVES = 3
/** One XP for a right answer, for so many answers of a round and so many rounds of a day. */
export const ARCADE_XP_ANSWERS = 30
export const ARCADE_PAID_ROUNDS = 10

/** Is what it says true? `sub`: what it is said to mean. `fix`: the right statement, shown after a slip. */
export interface ClaimItem { kind: 'claim', text: string, sub?: string, right: boolean, fix: string }
/** Tiles to tap in order. `stack`: steps, one under another, below the sum they solve. */
export interface OrderItem { kind: 'order', show: string, tiles: string[], answer: string[], join: string, rtl?: true, stack?: true }
/** One of a few. */
export interface PickItem { kind: 'pick', show: string, sub?: string, options: { label: string, sub?: string }[], right: number }
/** A sum to answer on the keypad: a whole number. */
export interface SumItem { kind: 'sum', show: string, answer: string, fix: string }
export type ArcadeItem = ClaimItem | OrderItem | PickItem | SumItem
/** 1 or 0 for true or false; tiles by number; the option (-1 when it landed first); what was typed ('' when skipped). */
export type ArcadeMove = number | string | number[]

/** What the games are made of. */
export interface ArcadeSource {
  maths: MathsSpec[]
  /** The grade of the level, for the steps of a sum. */
  grade: number
  /** Things that belong together: a word and its meaning, a country and its capital. */
  pairs: Pair[]
  /** Sentences whose words can be put in order, with their meaning. */
  sentences: Sentence[]
}
export interface Pair { term: string, sub?: string, meaning: string }
export interface Sentence { words: string[], meaning: string, join: string, rtl?: true }

export interface ArcadeRound { id: number, game: ArcadeGame, items: ArcadeItem[] }
export interface ArcadePaid { xp: number, streak: number, streakUp: boolean, /** The day's paid rounds are used up. */ capped: boolean }
export interface ArcadeResult extends ArcadePaid { score: number, correct: number, answered: number, best: number, record: boolean }
export interface ArcadeCard { game: ArcadeGame, best: number }
export interface ArcadeView {
  /** What the course gives the games to play with. */
  kind: 'maths' | 'words' | 'facts'
  games: ArcadeCard[]
  tug: boolean
}

type Rand = () => number
const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))
const pick = <T>(r: Rand, a: readonly T[]): T => a[Math.floor(r() * a.length)]!
/** `n` items made from a list gone through again and again, in another order each time and never the same twice in a row. */
function deal<T, U>(list: T[], n: number, r: Rand, make: (x: T) => U | null): U[] {
  const out: U[] = []
  let queue: T[] = []
  let last: T | undefined
  for (let i = 0; i < n * 3 && out.length < n && list.length; i++) {
    if (!queue.length) {
      queue = shuffle(list, r)
      if (queue.length > 1 && queue[0] === last) queue.push(queue.shift()!)
    }
    last = queue.shift()!
    const made = make(last)
    if (made) out.push(made)
  }
  return out
}

// ---------- What there is to play with ----------

/** Pairs where each term and each meaning comes once, so an answer is never right twice. */
export function onlyPairs(pairs: Pair[]): Pair[] {
  const seen = new Set<string>()
  return pairs.filter((p) => {
    const [term, meaning] = [`t:${plain(p.term)}`, `m:${plain(p.meaning)}`]
    if (!plain(p.term) || !plain(p.meaning) || seen.has(term) || seen.has(meaning)) return false
    seen.add(term).add(meaning)
    return true
  })
}
const ownLang = (x: WordContext) => (x.own !== x.lang ? x.own : x.lang === 'uz' ? 'ru' : 'uz')
export function wordPairs(words: Word[], x: WordContext): Pair[] {
  const pairs = onlyPairs(words.filter(w => w.forms[x.lang]).map((w) => {
    const reading = w.notes[x.lang]?.reading
    return { term: wordText(w, x.lang as TaughtLang), meaning: w.forms[ownLang(x)] ?? '', ...(reading ? { sub: reading } : {}) }
  }))
  // "panda" is panda: nothing to know, so only where words are few.
  const telling = pairs.filter(p => plain(p.term) !== plain(p.meaning))
  return telling.length >= 4 ? telling : pairs
}

const END = /[.?!。？！।؟]+$/
const SENTENCE_WORDS = [3, 9] as const
/** The sentences of a language course that can be put in order: those of its exercises and the examples of its words. */
export function sentencesFrom(items: SentencesSpec['items'], words: Word[], x: WordContext): Sentence[] {
  if (!x.lang) return []
  const { joined, rtl } = languageOf(x.lang)
  const own = ownLang(x)
  const all = [
    ...items.map(s => ({ text: s.text, meaning: s.meaning[own] || s.meaning.uz })),
    // Written without spaces, an example does not say where its words end.
    ...(joined ? [] : words.map(w => ({ text: w.example?.[x.lang] ?? '', meaning: w.example?.[own] ?? w.forms[own] ?? '' })))
  ]
  const seen = new Set<string>()
  return all.flatMap(({ text, meaning }) => {
    const parts = text.trim().replace(END, '').split(/\s+/).filter(Boolean)
    const key = plain(text)
    if (seen.has(key) || parts.length < SENTENCE_WORDS[0] || parts.length > SENTENCE_WORDS[1]) return []
    seen.add(key)
    return [{ words: parts, meaning, join: joined ? '' : ' ', ...(rtl ? { rtl } : {}) }]
  })
}

/** The sums of a grade, where the lessons do not say what they practise. */
export function gradeMaths(grade: number): MathsSpec[] {
  const max = [20, 100, 100, 1000][Math.min(4, Math.max(1, grade)) - 1]!
  const tables = grade < 3 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 7, 8, 9]
  const of = (skill: MathsSpec['skill'], more: Partial<MathsSpec> = {}): MathsSpec => ({ type: 'maths', skill, games: [], ...more })
  return [
    of('add', { max }), of('subtract', { max }),
    ...(grade > 1 ? [of('multiply', { tables }), of('divide', { tables })] : []),
    ...(grade > 4 ? [of('fractions', { dens: [2, 3, 4, 5, 8] })] : [])
  ]
}

/** The games there is enough for. */
export function gamesOf(s: ArcadeSource): ArcadeGame[] {
  if (s.maths.length) return ['sprint', 'swipe', 'steps']
  const pairs = s.pairs.length >= 4
  return [
    ...(pairs ? ['swipe' as const] : []),
    ...(s.sentences.length >= 2 ? ['order' as const] : []),
    ...(pairs ? ['rain' as const, 'speed' as const] : [])
  ]
}

// ---------- Making rounds ----------

const SUMS: MathsSpec['skill'][] = ['add', 'subtract', 'multiply', 'divide']
/** A sum whose answer is a whole number: "7 + 8 = ?", "4 × ? = 20", "3, 6, ?, 12". */
function sum(specs: MathsSpec[], r: Rand): SumItem {
  const spec = pick(r, specs)
  const game = SUMS.includes(spec.skill) && r() < 0.7 ? 'choose' as const : 'write' as const
  const [q] = makeRounds({ id: 0, spec: { ...spec, games: [game] } }, 1, r, null)
  const answer = q!.game === 'choose' ? q!.options[q!.right]!.label : q!.game === 'write' ? q!.answers[0]! : ''
  return { kind: 'sum', show: q!.show!.label, answer, fix: q!.note! }
}
function sumClaim(specs: MathsSpec[], r: Rand): ClaimItem {
  const [q] = makeRounds({ id: 0, spec: { ...pick(r, specs), games: ['truefalse'] } }, 1, r, null)
  return { kind: 'claim', text: q!.show!.label, right: q!.game === 'truefalse' && q!.right, fix: q!.note! }
}

/** A sum done one operation at a time; from grade 5, an equation by turns. */
function steps(s: ArcadeSource, r: Rand, i: number): OrderItem {
  const lines: string[] = []
  let show: string
  if (s.grade > 4 && i % 2) {
    const [a, x, b] = [int(r, 2, 9), int(r, 2, 12), int(r, 1, 20)]
    const c = a * x + b
    show = `${a}x + ${b} = ${c}`
    lines.push(`${a}x = ${c} − ${b}`, `${a}x = ${c - b}`, `x = ${c - b} ÷ ${a}`, `x = ${x}`)
  } else {
    const max = Math.max(10, ...s.maths.map(m => m.max ?? 0))
    const tables = s.maths.flatMap(m => m.tables ?? [])
    const many = s.maths.some(m => m.skill === 'multiply' || m.skill === 'divide' || m.skill === 'fractions')
    const [a, b] = many ? [pick(r, tables.length ? tables : [2, 3, 4, 5]), int(r, 2, 9)] : [int(r, 2, Math.floor(max / 3)), int(r, 3, Math.floor(max / 3))]
    let at = many ? a * b : a + b
    show = `${a} ${many ? '×' : '+'} ${b}`
    lines.push(`${show} = ${at}`)
    // Up and down by turns, never by the same number twice, and within what the grade counts to.
    const room = many ? Infinity : max - at
    for (let k = 0, minus = room < 4 || r() < 0.5, last = 0; k < (s.grade > 2 ? 3 : 2); k++, minus = !minus) {
      const top = minus ? Math.min(at - 1, Math.max(9, Math.floor(max / 2))) : Math.min(Math.max(9, Math.floor(max / 4)), many ? Infinity : max - at)
      let n = int(r, 1, Math.max(1, top))
      if (n === last) n = n > 1 ? n - 1 : n + 1
      last = n
      const to = minus ? at - n : at + n
      show += ` ${minus ? '−' : '+'} ${n}`
      lines.push(`${at} ${minus ? '−' : '+'} ${n} = ${to}`)
      at = to
    }
  }
  return { kind: 'order', show, tiles: mix(lines, r), answer: lines, join: '\n', stack: true }
}
/** Shuffled, and not in the right order by chance. */
function mix(answer: string[], r: Rand) {
  const tiles = shuffle(answer, r)
  return tiles.join() === answer.join() ? [...tiles.slice(1), tiles[0]!] : tiles
}

/** Two to four choices with the right one among them. */
function choices<T extends { label: string }>(right: T, others: T[], n: number, r: Rand) {
  const options = shuffle([right, ...shuffle(others, r).slice(0, n - 1)], r)
  return { options, right: options.indexOf(right) }
}
const asTerm = (p: Pair) => ({ label: p.term, ...(p.sub ? { sub: p.sub } : {}) })
/** The term, and its meaning among others. */
function meaningOf(p: Pair, all: Pair[], n: number, r: Rand): PickItem {
  return { kind: 'pick', show: p.term, ...(p.sub ? { sub: p.sub } : {}), ...choices({ label: p.meaning }, all.filter(o => o !== p).map(o => ({ label: o.meaning })), n, r) }
}
function pairClaim(p: Pair, all: Pair[], r: Rand): ClaimItem {
  const right = r() < 0.5
  return { kind: 'claim', text: p.term, sub: right ? p.meaning : pick(r, all.filter(o => o !== p)).meaning, right, fix: `${p.term} — ${p.meaning}` }
}
/** The sentence with its meaning; when it is not right, one of its words is another's. */
function sentenceClaim(s: Sentence, all: Sentence[], r: Rand): ClaimItem {
  const own = new Set(s.words.map(plain))
  const strangers = [...new Set(all.flatMap(o => o.words).filter(w => plain(w) && !own.has(plain(w))))]
  const right = !strangers.length || r() < 0.5
  // Never the first word: its capital letter would give the change away.
  const at = right ? -1 : int(r, 1, s.words.length - 1)
  const lower = strangers.filter(w => w === w.toLowerCase())
  const put = right ? '' : pick(r, lower.length ? lower : strangers)
  return { kind: 'claim', text: s.words.map((w, i) => (i === at ? put : w)).join(s.join), sub: s.meaning, right, fix: s.words.join(s.join) }
}

export function arcadeItems(game: ArcadeGame, s: ArcadeSource, r: Rand): ArcadeItem[] {
  const n = ITEMS[game]
  if (!gamesOf(s).includes(game)) return []
  switch (game) {
    case 'sprint': return fresh(n, () => sum(s.maths, r))
    case 'steps': return fresh(n, i => steps(s, r, i))
    case 'order': return deal(s.sentences, Math.min(n, s.sentences.length), r, x => ({ kind: 'order', show: x.meaning, tiles: mix(x.words, r), answer: x.words, join: x.join, ...(x.rtl ? { rtl: x.rtl } : {}) }))
    case 'rain': return deal(s.pairs, n, r, p => ({ kind: 'pick', show: p.meaning, ...choices(asTerm(p), s.pairs.filter(o => o !== p).map(asTerm), 4, r) }))
    case 'speed': return deal(s.pairs, n, r, p => meaningOf(p, s.pairs, 4, r))
    case 'swipe': {
      if (s.maths.length) return fresh(n, () => sumClaim(s.maths, r))
      const [words, sentences] = [deal(s.pairs, n, r, p => pairClaim(p, s.pairs, r)), deal(s.sentences, n, r, x => sentenceClaim(x, s.sentences, r))]
      return Array.from({ length: n }, (_, i) => (i % 2 ? sentences[i] ?? words[i] : words[i])!)
    }
  }
}
/** Made one by one, none the same as the one before it. */
function fresh<T extends { show?: string, text?: string }>(n: number, make: (i: number) => T): T[] {
  const out: T[] = []
  const face = (x: T | undefined) => x?.show ?? x?.text
  for (let i = 0; i < n; i++) {
    let x = make(i)
    // Not among the last eight; with fewer to choose from, further back is all that can be asked.
    for (let k = 0; k < 16 && out.slice(-Math.max(1, 8 - k)).some(o => face(o) === face(x)); k++) x = make(i)
    out.push(x)
  }
  return out
}

// ---------- Scoring ----------

export function isHit(item: ArcadeItem, move: ArcadeMove | null | undefined): boolean {
  switch (item.kind) {
    case 'claim': return move === Number(item.right)
    case 'pick': return move === item.right
    case 'sum': return move === item.answer
    case 'order': return Array.isArray(move) && new Set(move).size === item.tiles.length && move.map(i => item.tiles[i]).join(item.join) === item.answer.join(item.join)
  }
}
/** How much a run of right answers multiplies the next one by: ×2 after three, no more than ×4. */
export const comboOf = (run: number) => Math.min(4, 1 + Math.floor(run / 3))
/** Milliseconds a drop takes to land: faster with every right answer. */
export const fallTime = (right: number) => Math.max(2500, 7000 - right * 250)

/** The score of a round so far. `left`: the seconds left when everything was put in order. */
export function arcadeScore(game: ArcadeGame, items: ArcadeItem[], moves: (ArcadeMove | null)[], left = 0) {
  let [score, correct, run, missed, answered] = [0, 0, 0, 0, 0]
  for (const [i, item] of items.entries()) {
    if (i >= moves.length || (game === 'rain' && missed >= ARCADE_LIVES)) break
    answered++
    if (!isHit(item, moves[i])) {
      run = 0
      missed++
      continue
    }
    correct++
    score += game === 'swipe' ? 10 * comboOf(run) : game === 'sprint' ? 10 + Math.min(10, run * 2) : game === 'order' || game === 'steps' ? 10 : 1
    run++
  }
  if ((game === 'order' || game === 'steps') && correct && answered === items.length) score += Math.max(0, Math.min(ARCADE_SECONDS[game], Math.round(left)))
  return { score, correct, answered, run }
}

// ---------- Tug of war ----------

export const TUG_SECONDS = 60
/** From meeting a rival to the first question, */
export const TUG_READY_MS = 3500
/** without one for this long a bot takes the other end, */
export const TUG_BOT_AFTER_MS = 15_000
/** and after the minute the last answers may still arrive. */
export const TUG_GRACE_MS = 1500
/** A rival not heard from for this long is not waiting any more. */
export const TUG_GONE_MS = 6000
export const TUG_REMATCH_MS = 20_000
const TUG_QUESTIONS = 90
const TUG_BOT = { accuracy: 0.75, from: 1500, to: 3600 }

export type TugPhase = 'searching' | 'hosting' | 'playing' | 'over'
export interface TugPlayer { name: string, avatar: string, xp: number, bot: boolean }
export interface TugView {
  id: number
  phase: TugPhase
  /** For a friend to join with. */
  code: string | null
  /** Milliseconds until a bot joins, until the first question and until the end. */
  botIn: number
  startsIn: number
  endsIn: number
  /** Sent until the player has them. */
  questions: PickItem[]
  /** What the server has of the player's answers. */
  answers: number[]
  me: TugPlayer
  rival: TugPlayer | null
  mine: number
  theirs: number
  /** The rival left before the end. */
  left: boolean
  rematch: 'none' | 'waiting' | 'asked' | 'declined'
  /** The match that follows, once both want one. */
  next: number | null
  paid: ArcadePaid | null
}

/** The same questions for both: a sum with two answers, or a term with two meanings. */
export function tugQuestions(s: ArcadeSource, r: Rand, n = TUG_QUESTIONS): PickItem[] {
  if (!s.maths.length) return s.pairs.length < 4 ? [] : deal(s.pairs, n, r, p => meaningOf(p, s.pairs, 2, r))
  return fresh(n, () => {
    const q = sum(s.maths, r)
    const right = Number(q.answer)
    const near = [right - 1, right + 1, right + 2, right + 10, right - 10].filter(x => x >= 0 && x !== right)
    return { kind: 'pick' as const, show: q.show, ...choices({ label: q.answer }, [{ label: String(pick(r, near)) }], 2, r) }
  })
}
export const tugRight = (questions: PickItem[], answers: number[]) => answers.filter((a, i) => questions[i]?.right === a).length
/** Nobody answers faster than this: what comes sooner than it can is not counted. */
export const tugPossible = (ms: number) => Math.max(0, Math.floor(ms / 350) + 1)

/** When the bot answers each question, in milliseconds from the start, and what. */
export function botMoves(questions: PickItem[], r: Rand): [number, number][] {
  const out: [number, number][] = []
  let at = 0
  for (const q of questions) {
    at += int(r, TUG_BOT.from, TUG_BOT.to)
    if (at > TUG_SECONDS * 1000) break
    out.push([at, r() < TUG_BOT.accuracy ? q.right : 1 - q.right])
  }
  return out
}
/** Four digits that are easy to say to a friend. */
export const tugCode = (r: Rand) => String(int(r, 1000, 9999))
/** Where the knot sits, from 0 (all the way to the left, the learner's end) to 1: pulled towards whoever is ahead. */
export const tugKnot = (mine: number, theirs: number) => (mine + theirs ? theirs / (mine + theirs) : 0.5)
