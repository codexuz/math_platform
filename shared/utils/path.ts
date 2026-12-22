/**
 * The learning path the app draws: a course has levels, a level is a row of units, a unit a row of
 * steps (lessons, reviews, tests) with a chest at the end. This file says what is open and holds the shapes the server
 * sends; covered by tests/path.test.ts.
 */
import type { CourseSubject } from './languages'
import type { ExerciseForm } from './exercises'
import type { Activity, GameKind, MathsSkill, Round } from './rounds'

/** What a unit is made of. A lesson has a lecture and exercises; the chest comes after the last step. */
export const STEP_KINDS = ['lesson', 'review', 'test'] as const
export type StepKind = typeof STEP_KINDS[number]

/** Animals a learner can be. */
export const AVATARS = ['🦊', '🐼', '🦁', '🐯', '🐸', '🐰', '🐨', '🦉', '🐙', '🦄', '🐧', '🐝'] as const
/** Profiles under one account. */
export const CHILDREN_MAX = 5

/** Daily XP goals a learner can pick from. */
export const DAILY_GOALS = [10, 20, 30, 50] as const

/** XP: per round right at the first try, and for finishing a step the first time. */
export const LEVEL_XP = 2
export const LEVEL_FINISH_XP = 5
/** Coins: finishing a step the first time (each course sets it for its lessons), more for three stars, and a unit's chest. */
export const LEVEL_COINS = 5
export const STAR_COINS = 5
export const CHEST_COINS = 25
export const CHEST_COINS_MAX = 500

export type StepState = 'done' | 'open' | 'locked'
/** Why a step is locked: the one before it is not done, or its day has not come. */
export type LockReason = 'previous' | 'date'
/** What a step holds. */
export interface StepParts {
  /** The lecture: videos, and notes and files. */
  videos: number
  notes: number
  /** Words to learn. */
  words: number
  /** A lesson's exercises, and how many are passed. */
  exercises: number
  passed: number
  /** What a review repeats: games, else problems. */
  games: boolean
  problems: number
  test: { questions: number, minutes: number } | null
  /** Its problems or its test were started and not finished. */
  openTry: boolean
}
/** A step of a unit: a lesson, a review or a test. */
export interface PathLesson {
  id: number
  title: string
  kind: StepKind
  /** What its button shows. */
  icon: StepIcon
  state: StepState
  why: LockReason | null
  /** When a closed step opens. */
  opensAt: string | null
  dueAt: string | null
  minutes: number | null
  stars: number
  /** How much of it is done, in percent. */
  percent: number
  premium: boolean
  parts: StepParts
}
export type StepIcon = GameKind | 'mix' | 'words' | 'talk' | 'topic' | 'test' | 'quiz' | 'reading' | 'listening'
export interface PathUnit {
  id: number
  title: string
  emoji: string
  lessons: PathLesson[]
  chest: 'locked' | 'ready' | 'taken'
}
/** A level of the course (A1, Grade 3 …) with how much of it is done. */
export interface PathLevel { id: number, title: string, grade: number | null, lessons: number, done: number }
export interface PathCourse { id: number, slug: string, subject: CourseSubject, emoji: string, title: string, description: string | null, lessons: number, done: number, premium: boolean }
export interface PathView {
  course: PathCourse
  courses: PathCourse[]
  /** The course's levels, easiest first, and the one shown. */
  levels: PathLevel[]
  level: number
  units: PathUnit[]
  /** Items to repeat today. */
  due: number
}

/**
 * What is open in a level: the first unit, then each unit once the one before it is finished;
 * inside a unit, each step opens the next. A `free` course is open throughout: learners pick the
 * topic they need.
 */
export function stepStates(units: { done: boolean }[][], free = false): StepState[][] {
  let before = true
  return units.map((steps) => {
    let open = free || before
    const states = steps.map((s): StepState => {
      if (s.done) {
        open = true
        return 'done'
      }
      const state = open ? 'open' : 'locked'
      if (!free) open = false
      return state
    })
    before = steps.length > 0 && steps.every(s => s.done)
    return states
  })
}

/**
 * The level to show: the one the learner chose; else, where levels are school grades, the learner's
 * own grade (or the nearest below it); else the first one not finished.
 */
export function currentLevel<T extends { id: number, grade: number | null, lessons: number, done: number }>(levels: T[], chosen: number | null, grade: number | null): T | undefined {
  const own = levels.find(l => l.id === chosen)
  if (own) return own
  if (grade !== null && levels.some(l => l.grade !== null)) return levels.filter(l => l.grade !== null && l.grade <= grade).at(-1) ?? levels[0]
  return levels.find(l => l.done < l.lessons) ?? levels.at(-1)
}

/** A step's picture: what its first exercise is. */
export function stepIcon(kind: StepKind, first: { form: ExerciseForm, game: Activity | null } | null | undefined): StepIcon {
  if (kind === 'review') return 'mix'
  if (kind === 'test') return 'test'
  if (!first) return 'topic'
  const g = first.game
  if (first.form !== 'game' || !g) return first.form === 'game' ? 'topic' : first.form
  if (g.type === 'sentences') return 'talk'
  if (g.type === 'match') return 'pairs'
  if (g.type === 'groups') return 'sort'
  if (g.type === 'words') return g.games[0] === 'sort' ? 'sort' : 'words'
  return g.games[0] ?? 'build'
}

/** A play as the app gets it. */
export interface PlayStart { id: number, title: string, rounds: Round[] }
export interface PlayResult extends Settled {
  correct: number
  total: number
  stars: number
  percent: number
  /** Enough for the exercise to count (always so in a review). */
  passed: boolean
  xp: number
  streak: number
  /** True the first time today. */
  streakUp: boolean
}
/** What finishing something did to its lesson. */
export interface Settled {
  /** The lesson is now finished, for the first time. */
  lesson: boolean
  /** The whole course is. */
  course: boolean
  coins: number
  /** The unit's chest is now ready. */
  chest: boolean
}
export interface Profile { id: number, name: string, avatar: string | null, grade: number | null, xp: number, streak: number, owner: boolean }

/** What to call a skill in the admin. */
export const SKILL_NAMES: Record<MathsSkill, string> = { numbers: 'Numbers', add: 'Addition', subtract: 'Subtraction', multiply: 'Multiplication', divide: 'Division', fractions: 'Fractions' }

// ---------- Building a course ----------

export const STEP_NAMES: Record<StepKind, string> = { lesson: 'Lesson', review: 'Review', test: 'Test' }
/** What a step holds, as the course builder counts it. */
export interface StepContent {
  kind: StepKind
  videos: number
  notes: number
  /** Finished ones: an exercise still being written is not shown to learners. */
  exercises: number
  tests: number
}
/** What a step still needs before learners can have it, or null. `unit` is every step of its unit. */
export function stepGap(step: StepContent, unit: StepContent[]): string | null {
  if (step.kind === 'test') return step.tests ? null : 'Add at least one question.'
  if (step.kind === 'review') return unit.some(s => s.kind === 'lesson' && s.exercises) ? null : 'The unit has no lesson with exercises to review yet.'
  return step.videos || step.notes || step.exercises ? null : 'Add a lecture or finish an exercise.'
}
