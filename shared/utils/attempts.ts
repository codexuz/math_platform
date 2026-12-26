/** The shapes the session API sends (see server/api/attempts), for the website and the phone app. */
import type { AttemptScore, PublicQuestion } from './bank'
import type { AnswerTime, ExerciseForm } from './exercises'
import type { Given } from './math-check'
import type { Settled } from './path'

export interface AttemptAnswer {
  questionId: number
  given: Given | null
  flagged: boolean
  correct?: boolean
  share?: number
  parts?: Record<string, boolean>
  answer?: string
  solution?: string
  key?: string | string[] | Record<string, string> | null
  /** Written work that is not marked yet. */
  waiting?: boolean
}
/** What an exercise's questions are about, in the learner's language. */
export interface MaterialView { title: string | null, passage: string | null, audio: string | null, plays: number, transcript: string | null }
export interface AttemptView {
  id: number
  mode: 'test' | 'lesson' | 'exercise'
  /** The step of the course this belongs to (modes lesson and test). */
  lessonId?: number | null
  /** A topic's exercises or test: its course (to go back to) and the topic's title. */
  lesson?: { id: number, course: { slug: string, title: string }, title: string } | null
  /** A try at an exercise of a lesson. */
  exercise: { id: number, form: ExerciseForm, pass: number, answers: AnswerTime, material: MaterialView | null } | null
  /** A try at a mock test: which one. */
  mock?: { id: number } | null
  title: string
  finished: boolean
  deadline: string | null
  startedAt: string
  now: string
  questions: PublicQuestion[]
  answers: AttemptAnswer[]
}
/** What handing a try in gives. */
export interface Finished extends Omit<Settled, 'course'> { id: number, mode: string, exerciseId: number | null, lessonId: number | null, correct: number, total: number, xp: number, percent: number, stars: number, pass: number, waiting: boolean, passed: boolean }
export interface Marked {
  correct: boolean
  share: number
  parts?: Record<string, boolean>
  xp: number
  answer: string
  solution: string
  key: string | string[] | Record<string, string> | null
  /** Written work: someone will mark it. */
  waiting?: boolean
}

/** One question of a finished try, with how it was answered. */
export interface ResultItem {
  n: number
  question: PublicQuestion
  givenRaw: Given | null
  key: string | string[] | Record<string, string> | null
  given: string
  blank: boolean
  correct: boolean
  share: number
  answer: string
  solution: string
  /** Written work: not marked yet, and what was said about it. */
  waiting: boolean
  feedback: string | null
}
export interface AttemptResult {
  id: number
  mode: string
  title: string
  /** A try at a mock test: which one. */
  mock?: { id: number } | null
  /** A step of a course: its course. */
  lesson: { id: number, course: { slug: string, title: string }, title: string } | null
  /** A try at an exercise. `answers`: whether the right ones may be shown. */
  exercise: { id: number, form: ExerciseForm, pass: number, passed: boolean, waiting: boolean, late: boolean, feedback: string | null, answers: boolean, opensAt: string | null, material: MaterialView | null } | null
  percent: number
  timeMin: number | null
  startedAt: string
  seconds: number
  correct: number
  total: number
  answered: number
  xp: number
  score: AttemptScore | null
  items: ResultItem[]
}

/** Tries at mock tests are kept apart from the others and numbered on their own: their address in the API. */
export const triesPath = (mock: boolean) => (mock ? '/api/mock-attempts' : '/api/attempts')
