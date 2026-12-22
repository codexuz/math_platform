/**
 * The learning path the app's map draws: a course is a row of units (islands), a unit a row of
 * levels, with a chest at the end. This file says what is open and holds the shapes the server
 * sends; covered by tests/path.test.ts.
 */
import type { CourseSubject, GameKind, GameSpec, MathsSkill, Round } from './rounds'

/** Animals a learner can be. */
export const AVATARS = ['🦊', '🐼', '🦁', '🐯', '🐸', '🐰', '🐨', '🦉', '🐙', '🦄', '🐧', '🐝'] as const
/** Profiles under one account. */
export const CHILDREN_MAX = 5

/** Daily XP goals a learner can pick from. */
export const DAILY_GOALS = [10, 20, 30, 50] as const

/** XP: per round right at the first try, and for finishing a level the first time. */
export const LEVEL_XP = 2
export const LEVEL_FINISH_XP = 5
/** Coins: the first finish, more for three stars, and a unit's chest. */
export const LEVEL_COINS = 5
export const STAR_COINS = 5
export const CHEST_COINS = 25

export type LevelState = 'done' | 'open' | 'locked'
export interface PathLevel {
  id: number
  title: string
  kind: 'topic' | 'game'
  /** What its button shows. */
  icon: LevelIcon
  state: LevelState
  stars: number
  premium: boolean
  /** A teacher's topic: what it holds, and its exercises left open. */
  topic: { problems: number, videos: number, testQuestions: number, testMinutes: number, openTry: boolean } | null
}
export type LevelIcon = GameKind | 'mix' | 'words' | 'talk' | 'topic'
export interface PathUnit {
  id: number
  title: string
  emoji: string
  grade: number
  levels: PathLevel[]
  chest: 'locked' | 'ready' | 'taken'
}
export interface PathCourse { id: number, slug: string, subject: CourseSubject, title: string, levels: number, done: number }
export interface PathView {
  course: PathCourse
  courses: PathCourse[]
  units: PathUnit[]
  /** Items to repeat today. */
  due: number
}

/**
 * What is open. A unit starts open when it is the first, when the one before it is finished, or
 * when it suits the learner's grade or a younger one. Inside it, each level opens the next. Exam
 * courses are open throughout: students pick the topic they need.
 */
export function levelStates(units: { grade: number, levels: { done: boolean }[] }[], grade: number | null, free = false): LevelState[][] {
  let before = true
  return units.map((u) => {
    let open = free || before || (grade !== null && u.grade <= grade)
    const states = u.levels.map((l): LevelState => {
      if (l.done) {
        open = true
        return 'done'
      }
      const state = open ? 'open' : 'locked'
      if (!free) open = false
      return state
    })
    before = u.levels.length > 0 && u.levels.every(l => l.done)
    return states
  })
}

export function levelIcon(kind: 'topic' | 'game', spec: GameSpec | null): LevelIcon {
  if (kind === 'topic' || !spec) return 'topic'
  if (spec.type === 'mix') return 'mix'
  if (spec.type === 'sentences') return 'talk'
  if (spec.type === 'words') return spec.games[0] === 'sort' ? 'sort' : 'words'
  return spec.games[0] ?? 'build'
}

/** A play as the app gets it. */
export interface PlayStart { id: number, title: string, subject: CourseSubject, rounds: Round[] }
export interface PlayResult {
  correct: number
  total: number
  stars: number
  xp: number
  coins: number
  streak: number
  /** True the first time today. */
  streakUp: boolean
  /** The unit's chest is now ready. */
  chest: boolean
}
export interface Profile { id: number, name: string, avatar: string | null, grade: number | null, xp: number, streak: number, owner: boolean }

/** What to call a skill in the admin. */
export const SKILL_NAMES: Record<MathsSkill, string> = { numbers: 'Numbers', add: 'Addition', subtract: 'Subtraction', multiply: 'Multiplication', divide: 'Division', fractions: 'Fractions' }
