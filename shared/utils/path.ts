/**
 * The learning path the app draws: a course is a row of units, a unit a row of
 * steps (lessons, reviews, tests) with a chest at the end. This file says what is open and holds the shapes the server
 * sends; covered by tests/path.test.ts.
 */
import type { CourseSubject } from './languages'
import type { ExerciseForm } from './exercises'
import type { Activity, MathsSkill, Round } from './rounds'

/** What a unit is made of. A lesson has a lecture and exercises; the chest comes after the last step. */
export const STEP_KINDS = ['lesson', 'review', 'test'] as const
export type StepKind = typeof STEP_KINDS[number]

/** Animals a learner can be. */
export const AVATARS = ['🦊', '🐼', '🦁', '🐯', '🐸', '🐰', '🐨', '🦉', '🐙', '🦄', '🐧', '🐝'] as const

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
  /** What a review repeats: practice, else problems. */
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
export type StepIcon = MathsSkill | 'pairs' | 'sort' | 'mix' | 'words' | 'talk' | 'topic' | 'test' | 'quiz' | 'reading' | 'listening'
export interface PathUnit {
  id: number
  title: string
  /** Its picture; the emoji stands in where there is none. */
  image: string | null
  emoji: string
  lessons: PathLesson[]
  chest: 'locked' | 'ready' | 'taken'
}
export interface PathCourse { id: number, slug: string, subject: CourseSubject, emoji: string, title: string, /** The school grade it is for, when it is for one. */ grade: number | null, description: string | null, lessons: number, done: number, premium: boolean }
export interface PathView {
  course: PathCourse
  courses: PathCourse[]
  /** The whole course, one unit after another. */
  units: PathUnit[]
  /** The step to go on with; null when everything open is done. */
  next: number | null
  /** Items to repeat today. */
  due: number
}

/**
 * What is open in a course: the first unit, then each unit once the one before it is
 * finished; inside a unit, each step opens the next. A `free` course is open throughout: learners
 * pick the topic they need.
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
 * The step to go on with: the first open one from the last step the learner began, so that a course where
 * everything is open goes on where they chose to start; else the first open one of all.
 */
export function nextStep(steps: Pick<PathLesson, 'id' | 'state' | 'premium' | 'percent'>[]): number | null {
  const open = (from: number) => steps.slice(from).find(l => l.state === 'open' && !l.premium)
  return (open(Math.max(0, steps.findLastIndex(l => l.percent > 0))) ?? open(0))?.id ?? null
}

/** Courses for a learner of a grade: those of their own grade first, then those for everyone, then other grades. */
export const gradeFirst = <T extends { grade: number | null }>(courses: T[], grade: number | null): T[] => {
  const rank = (c: T) => (c.grade === null ? 1 : c.grade === grade ? 0 : 2)
  return grade === null ? courses : [...courses].sort((a, b) => rank(a) - rank(b))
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
  if (g.type === 'words') return 'words'
  return g.skill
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

/** What to call a skill in the admin. */
export const SKILL_NAMES: Record<MathsSkill, string> = { numbers: 'Numbers', add: 'Addition', subtract: 'Subtraction', multiply: 'Multiplication', divide: 'Division', fractions: 'Fractions' }

// ---------- Building a course ----------

/** More units than any course has. */
export const UNITS_MAX = 500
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
