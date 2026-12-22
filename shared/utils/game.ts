/**
 * Rewards on top of learning: streaks, daily tasks, coins and the shop, ranking periods and
 * achievements. Pure functions shared by the
 * server and the pages; covered by tests/game.test.ts.
 */
import { addDays, type Localized } from './bank'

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

// ---------- Daily quests ----------

/** What a daily task measures. The tasks themselves (target, coins, title) are set by admins. */
export const QUEST_KEYS = ['xp', 'correct', 'lessons', 'perfect', 'combo', 'minutes'] as const
export type QuestKey = typeof QUEST_KEYS[number]
/** Tasks shown a day when the admin has not set it. */
export const QUESTS_PER_DAY = 3

/** A daily task as an admin defined it. */
export interface QuestDef {
  id: number
  metric: QuestKey
  target: number
  coins: number
  icon: string
  title: Localized | null
  /** Shown every day, ahead of the rotating ones. */
  daily: boolean
  active: boolean
  position: number
}

/** A small stable hash for picking things per day and per student. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/**
 * The day's tasks: every active "daily" task, then rotating ones picked per student and day until
 * there are `perDay` (more when more than that are marked daily). Stable for a student and day.
 */
export function pickQuests<T extends Pick<QuestDef, 'id' | 'daily' | 'active' | 'position'>>(defs: T[], day: string, userId: number, perDay = QUESTS_PER_DAY): T[] {
  const live = defs.filter(d => d.active).sort((a, b) => a.position - b.position || a.id - b.id)
  const fixed = live.filter(d => d.daily)
  const rest = live.filter(d => !d.daily)
    .map(d => ({ d, h: hash(`${day}:${userId}:${d.id}`) }))
    .sort((a, b) => a.h - b.h)
    .slice(0, Math.max(0, perDay - fixed.length))
    .map(x => x.d)
    .sort((a, b) => a.position - b.position || a.id - b.id)
  return [...fixed, ...rest]
}

/** An admin's text with `{n}` filled in. */
export const fillN = (text: string, n: number | null) => text.replaceAll('{n}', n === null ? '' : String(n))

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

/** What an achievement counts. The achievements themselves (steps, name, colour) are set by admins. */
export const BADGE_KEYS = ['streak', 'xp', 'perfect', 'lessons', 'tests'] as const
export type BadgeKey = typeof BADGE_KEYS[number]
/** Tile colours an admin can pick for an achievement. */
export const BADGE_COLORS = ['flame', 'secondary', 'success', 'primary', 'error', 'info'] as const
export type BadgeColor = typeof BADGE_COLORS[number]

/** An achievement as an admin defined it: levels at each step of the counted number. */
export interface AchievementDef {
  id: number
  metric: BadgeKey
  steps: number[]
  icon: string
  color: BadgeColor
  name: Localized
  /** What to do for the next level; `{n}` is the next step. */
  hint: Localized | null
  active: boolean
  position: number
}

/** Icons admins pick from for tasks and achievements. */
export const REWARD_ICONS = [
  'i-lucide-zap', 'i-lucide-circle-check', 'i-lucide-book-open-check', 'i-lucide-sparkles', 'i-lucide-flame',
  'i-lucide-timer', 'i-lucide-trophy', 'i-lucide-clipboard-check', 'i-lucide-target', 'i-lucide-star',
  'i-lucide-medal', 'i-lucide-crown', 'i-lucide-rocket', 'i-lucide-brain', 'i-lucide-award', 'i-lucide-gem',
  'i-lucide-calculator', 'i-lucide-swords', 'i-lucide-heart', 'i-lucide-gift'
] as const

/** Level reached (0 = none yet) and the next step to aim for. */
export function badgeLevel(steps: number[], value: number): { level: number, next: number | null } {
  const level = steps.filter(s => value >= s).length
  return { level, next: steps[level] ?? null }
}
