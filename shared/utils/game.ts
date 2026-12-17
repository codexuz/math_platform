/**
 * Rewards and contests on top of practice: streaks, daily tasks, coins and the shop, contest
 * scoring, the quick maths games, ranking periods and achievements. Pure functions shared by the
 * server and the pages; covered by tests/game.test.ts.
 */
import { addDays } from './bank'

/** Whole days from `a` to `b` (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000)
}

/**
 * The streak after activity today. Missed days are covered by streak freezes while they last;
 * otherwise the streak starts again at 1.
 */
export function streakAfter(lastDay: string | null, today: string, streak: number, freezes: number): { streak: number, used: number } {
  if (!lastDay) return { streak: 1, used: 0 }
  const gap = daysBetween(lastDay, today)
  if (gap <= 0) return { streak: Math.max(1, streak), used: 0 }
  if (gap === 1) return { streak: streak + 1, used: 0 }
  const missed = gap - 1
  if (streak > 0 && missed <= freezes) return { streak: streak + 1, used: missed }
  return { streak: 1, used: 0 }
}

/** The streak shown today: still alive while yesterday was active or freezes cover the gap. */
export function visibleStreak(lastDay: string | null, today: string, streak: number, freezes: number): number {
  if (!lastDay) return 0
  const missed = daysBetween(lastDay, today) - 1
  return missed <= 0 || missed <= freezes ? streak : 0
}

/** Monday of the week that holds `day`. */
export function weekStart(day: string): string {
  const dow = new Date(`${day}T00:00:00Z`).getUTCDay()
  return addDays(day, -((dow + 6) % 7))
}

export const DAILY_GOALS = [10, 20, 30, 50] as const

// ---------- Daily quests ----------

export type QuestKey = 'xp' | 'correct' | 'lessons' | 'perfect' | 'combo' | 'minutes'
export interface QuestDef {
  key: QuestKey
  target: number
  coins: number
  icon: string
}
export const QUESTS: Record<QuestKey, QuestDef> = {
  xp: { key: 'xp', target: 50, coins: 10, icon: 'i-lucide-zap' },
  correct: { key: 'correct', target: 15, coins: 10, icon: 'i-lucide-circle-check' },
  lessons: { key: 'lessons', target: 2, coins: 15, icon: 'i-lucide-book-open-check' },
  perfect: { key: 'perfect', target: 1, coins: 20, icon: 'i-lucide-sparkles' },
  combo: { key: 'combo', target: 5, coins: 15, icon: 'i-lucide-flame' },
  minutes: { key: 'minutes', target: 10, coins: 10, icon: 'i-lucide-timer' }
}

/** A small stable hash for picking things per day and per student. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Three quests for the day: always one XP quest, then two others picked per student and day. */
export function questsFor(day: string, userId: number): QuestDef[] {
  const rest: QuestKey[] = ['correct', 'lessons', 'perfect', 'combo', 'minutes']
  const h = hash(`${day}:${userId}`)
  const a = h % rest.length
  const b = (a + 1 + ((h >>> 8) % (rest.length - 1))) % rest.length
  return [QUESTS.xp, QUESTS[rest[a]!], QUESTS[rest[b]!]]
}

/** The longest run of right answers in a list in answer order. */
export function longestRun(correct: boolean[]): number {
  let best = 0
  let run = 0
  for (const c of correct) {
    run = c ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

// ---------- Coins and the shop ----------

export const SHOP = {
  freeze: { cost: 100, max: 2, icon: 'i-lucide-snowflake' },
  boost: { cost: 50, minutes: 15, icon: 'i-lucide-rocket' }
} as const
export type ShopItem = keyof typeof SHOP

/** Extra XP for a practice session with every answer right. */
export const PERFECT_BONUS = 10

// ---------- Contests ----------

/** The daily challenge: the same questions for everyone that day, one go each. */
export const DAILY_SIZE = 5
export const DAILY_SECONDS = 45
export const DAILY_COINS = 10
/** Coins for the winner of a duel, and for the top three of a room with at least three players. */
export const DUEL_COINS = 5
export const ROOM_COINS = [15, 10, 5]
/** A duel waits this long for a real opponent before a bot steps in. */
export const MATCH_WAIT_MS = 12_000
export const DUEL_SIZE = 5
export const DUEL_SECONDS = 25
export const ROOM_SIZES = [5, 10, 15] as const
export const ROOM_SECONDS = [20, 30, 45, 60] as const
export const ROOM_MAX_PLAYERS = 50

/** Points for one answer: 100 for a right answer plus up to 50 for speed. */
export function answerPoints(correct: boolean, ms: number, limitMs: number): number {
  if (!correct) return 0
  const left = Math.max(0, Math.min(1, 1 - ms / Math.max(1, limitMs)))
  return 100 + Math.round(50 * left)
}

/** XP for contest answers: 2 per right answer. */
export const CONTEST_XP = 2

/** A 6-digit room PIN. */
export function makePin(rand: () => number = Math.random): string {
  return String(100000 + Math.floor(rand() * 900000))
}

export const BOT_NAMES = ['Robo Hisobchi', 'Bot Pifagor', 'Bot Xorazmiy', 'Bot Ulug‘bek', 'Bot Beruniy']

/** A bot opponent: right on 50–85% of questions, with an average speed. */
export function botResult(questions: number, limitMs: number, rand: () => number = Math.random) {
  const rate = 0.5 + rand() * 0.35
  let score = 0
  let correct = 0
  for (let i = 0; i < questions; i++) {
    if (rand() < rate) {
      correct++
      score += answerPoints(true, limitMs * (0.3 + rand() * 0.5), limitMs)
    }
  }
  return { name: BOT_NAMES[Math.floor(rand() * BOT_NAMES.length)]!, score, correct }
}

// ---------- Quick maths games (played in the browser) ----------

export type GameKey = 'speed' | 'truefalse' | 'compare'
export const GAMES: { key: GameKey, icon: string, seconds: number }[] = [
  { key: 'speed', icon: 'i-lucide-zap', seconds: 60 },
  { key: 'truefalse', icon: 'i-lucide-circle-check-big', seconds: 60 },
  { key: 'compare', icon: 'i-lucide-scale', seconds: 60 }
]
/** No one answers more than this many in a minute; higher scores are refused. */
export const GAME_MAX_CORRECT = 90
/** XP from quick games: 1 per right answer, at most this many a day. */
export const GAME_XP_DAY = 40

export interface SpeedTask { text: string, answer: number }
export interface TrueFalseTask { text: string, truth: boolean }
export interface CompareTask { left: string, right: string, answer: '<' | '=' | '>' }

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1))

/** An arithmetic task; harder as the level (right answers so far) grows. */
export function speedTask(level: number, rand: () => number = Math.random): SpeedTask {
  const tier = Math.min(3, Math.floor(level / 6))
  const op = int(rand, 0, tier === 0 ? 1 : 3)
  const big = [10, 20, 50, 100][tier]!
  if (op === 0) {
    const a = int(rand, 1, big)
    const b = int(rand, 1, big)
    return { text: `${a} + ${b}`, answer: a + b }
  }
  if (op === 1) {
    const a = int(rand, 2, big)
    const b = int(rand, 1, a)
    return { text: `${a} − ${b}`, answer: a - b }
  }
  if (op === 2) {
    const a = int(rand, 2, tier >= 3 ? 15 : 9)
    const b = int(rand, 2, 9)
    return { text: `${a} × ${b}`, answer: a * b }
  }
  const b = int(rand, 2, 9)
  const q = int(rand, 2, tier >= 3 ? 15 : 9)
  return { text: `${b * q} ÷ ${b}`, answer: q }
}

/** An equation that is true about half the time, wrong by a small amount otherwise. */
export function trueFalseTask(level: number, rand: () => number = Math.random): TrueFalseTask {
  const t = speedTask(level, rand)
  const truth = rand() < 0.5
  if (truth) return { text: `${t.text} = ${t.answer}`, truth }
  const off = int(rand, 1, 3) * (rand() < 0.5 ? -1 : 1)
  const shown = t.answer + off < 0 ? t.answer + Math.abs(off) : t.answer + off
  return { text: `${t.text} = ${shown}`, truth: false }
}

/** Compare two expressions. */
export function compareTask(level: number, rand: () => number = Math.random): CompareTask {
  const a = speedTask(level, rand)
  let b = speedTask(level, rand)
  if (rand() < 0.2) b = { text: String(a.answer), answer: a.answer }
  const answer = a.answer < b.answer ? '<' : a.answer > b.answer ? '>' : '='
  return { left: a.text, right: b.text, answer }
}

// ---------- Ranking ----------

export const PERIODS = ['day', 'week', 'month', 'year'] as const
export type Period = typeof PERIODS[number]

/** First day of the period that holds `day`. */
export function periodStart(period: Period, day: string): string {
  if (period === 'day') return day
  if (period === 'week') return weekStart(day)
  if (period === 'month') return `${day.slice(0, 7)}-01`
  return `${day.slice(0, 4)}-01-01`
}

// ---------- Achievements ----------

export type BadgeKey = 'streak' | 'xp' | 'perfect' | 'mocks' | 'topics' | 'contests'
export const BADGES: { key: BadgeKey, icon: string, steps: number[] }[] = [
  { key: 'streak', icon: 'i-lucide-flame', steps: [3, 7, 30] },
  { key: 'xp', icon: 'i-lucide-zap', steps: [100, 1000, 5000] },
  { key: 'perfect', icon: 'i-lucide-sparkles', steps: [1, 5, 20] },
  { key: 'topics', icon: 'i-lucide-book-open-check', steps: [3, 10, 25] },
  { key: 'mocks', icon: 'i-lucide-clipboard-check', steps: [1, 3, 10] },
  { key: 'contests', icon: 'i-lucide-trophy', steps: [1, 10, 50] }
]

/** Level reached (0 = none yet) and the next step to aim for. */
export function badgeLevel(steps: number[], value: number): { level: number, next: number | null } {
  const level = steps.filter(s => value >= s).length
  return { level, next: steps[level] ?? null }
}
