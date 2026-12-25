/**
 * A lesson's exercises. Each is a card of its own: questions written for it (alone, about a reading
 * text, or about a recording) or practice made of rounds, with its own settings: how many tries, what passes, how
 * long, when answers show and who marks written work. This file holds the rules both the server and
 * the pages use; covered by tests/exercises.test.ts.
 */
import type { AnswerKey } from './math-check'
import type { Localized, PublicQuestion, QuestionContent, QuestionType } from './bank'
import { LETTERS } from './given'
import type { Activity } from './rounds'
import type { StepKind } from './path'
import { shuffle, starsFor } from './rounds'

/** What an exercise is: questions, questions about a text, questions about a recording, or practice made of rounds. */
export const EXERCISE_FORMS = ['quiz', 'reading', 'listening', 'game'] as const
export type ExerciseForm = typeof EXERCISE_FORMS[number]
/** Exercises in one lesson. */
export const EXERCISES_MAX = 20

/** When a learner sees the right answers: after each question, at the end, once the lesson is due, or never. */
export const ANSWER_TIMES = ['each', 'end', 'due', 'never'] as const
export type AnswerTime = typeof ANSWER_TIMES[number]
/** Who marks written answers: the teacher, the teacher with a mark AI suggests, or AI alone. */
export const MARKERS = ['teacher', 'suggest', 'ai'] as const
export type Marker = typeof MARKERS[number]

/** What a learner practises. Reading and listening show in the exercise's form, writing in the question's type; a quiz says the rest itself. */
export const SKILLS = ['reading', 'listening', 'grammar', 'vocabulary', 'writing', 'general'] as const
export type Skill = typeof SKILLS[number]
/** What to call them in the admin. */
export const SKILL_LABELS: Record<Skill, string> = { reading: 'Reading', listening: 'Listening', grammar: 'Grammar', vocabulary: 'Vocabulary', writing: 'Writing', general: 'General' }
export const QUIZ_SKILLS = ['general', 'grammar', 'vocabulary'] as const
export type QuizSkill = typeof QUIZ_SKILLS[number]
export const questionSkill = (form: ExerciseForm, settings: Pick<ExerciseSettings, 'skill'>, type: QuestionType): Skill =>
  type === 'essay' ? 'writing' : form === 'reading' || form === 'listening' ? form : settings.skill ?? 'general'

export interface ExerciseSettings {
  /** How many tries a learner has; null: as many as they like. */
  tries: number | null
  /** The percent that passes. 0: finishing is enough. */
  pass: number
  /** Time for one try in minutes; null: no clock. */
  minutes: number | null
  /** Ask only this many questions, picked anew each try; null: all of them. */
  pick: number | null
  shuffleQuestions: boolean
  shuffleOptions: boolean
  /** Part of the marks for an answer that is partly right. */
  partial: boolean
  answers: AnswerTime
  marking: Marker
  /** What a quiz practises, for the results by skill. */
  skill?: QuizSkill
}
export const DEFAULT_SETTINGS: ExerciseSettings = { tries: null, pass: 60, minutes: null, pick: null, shuffleQuestions: false, shuffleOptions: false, partial: true, answers: 'each', marking: 'teacher' }
/** Practice is passed by finishing it: it goes on until every round is right. */
export const GAME_SETTINGS: ExerciseSettings = { ...DEFAULT_SETTINGS, pass: 0 }

/** What the questions of a reading or listening exercise are about. */
export interface ExerciseMaterial {
  title?: Localized | null
  /** The reading text. */
  passage?: Localized | null
  /** The recording, an uploaded /media/audio/… path. */
  audio?: string | null
  transcript?: string | null
  /** How many times the recording may be played in a try; 0: as often as they like. */
  plays?: number
  /** Whether the text of the recording shows with the answers. */
  showTranscript?: boolean
}

/** Marks in percent, whole numbers. */
export const percentOf = (share: number, total: number) => (total ? Math.round((share / total) * 100) : 0)
export const passes = (percent: number, s: Pick<ExerciseSettings, 'pass'>) => percent >= s.pass
/** Stars for a percent, the same steps as in practice. */
export const starsOf = (percent: number) => starsFor(percent, 100)

/** Whether the learner may see the right answers of a finished try now. */
export function answersOpen(s: Pick<ExerciseSettings, 'answers'>, dueAt: Date | string | null | undefined, now = Date.now()): boolean {
  if (s.answers === 'never') return false
  if (s.answers === 'due') return !dueAt || new Date(dueAt).getTime() <= now
  return true
}

/** Where a learner stands with an exercise, for its card. */
export type ExerciseState = 'new' | 'going' | 'waiting' | 'passed' | 'again' | 'spent'
export function exerciseState(x: { settings: Pick<ExerciseSettings, 'tries'>, used: number, open: boolean, waiting: boolean, passed: boolean }): ExerciseState {
  if (x.open) return 'going'
  if (x.passed) return 'passed'
  if (x.waiting) return 'waiting'
  if (!x.used) return 'new'
  return x.settings.tries !== null && x.used >= x.settings.tries ? 'spent' : 'again'
}
/** Whether another try may start. */
export const mayStart = (settings: Pick<ExerciseSettings, 'tries'>, used: number) => settings.tries === null || used < settings.tries

/** An exercise as the learner's lesson lists it. */
export interface ExerciseCard {
  id: number
  form: ExerciseForm
  title: string
  state: ExerciseState
  /** Questions in one try (0 for practice). */
  questions: number
  minutes: number | null
  /** The best percent so far, or null. */
  best: number | null
  stars: number
  pass: number
  used: number
  tries: number | null
}
/** A finished try, for the list under the exercise. */
export interface TryRow { id: number, at: string, percent: number, late: boolean, waiting: boolean, feedback: string | null }
/** The page of one exercise before it starts. */
export interface ExerciseView extends ExerciseCard {
  lesson: { id: number, title: string }
  course: string
  instructions: string | null
  /** "Each": the practice player, with an answer after every question; else the test player. */
  answers: AnswerTime
  dueAt: string | null
  /** Written answers a teacher or AI marks. */
  written: boolean
  /** The try to go on with. */
  openTry: number | null
  history: TryRow[]
  /** The exercise after this one that is not passed yet, for "Next". */
  next: number | null
}
export interface LessonVocabulary { words: number, seen: boolean }
/** The page of a lesson: what it holds and how much of it is done. */
export interface LessonHub {
  id: number
  title: string
  summary: string | null
  course: { id: number, title: string, emoji: string }
  unit: string
  /** Its number among the lessons of the level. */
  number: number
  done: boolean
  stars: number
  percent: number
  minutes: number | null
  dueAt: string | null
  coins: number
  theory: { videos: number, notes: number, files: number, seen: boolean } | null
  vocabulary: LessonVocabulary | null
  exercises: ExerciseCard[]
  /** The step after this one, when it is open. */
  next: { id: number, title: string, kind: StepKind } | null
}

// ---------- Mixing a try's questions ----------

/** Numbers from 0 to 1 that are the same for the same seed. */
export function seeded(seed: number): () => number {
  let s = (Math.imul(seed ^ 0x9E3779B9, 0x85EBCA6B) >>> 0) || 1
  return () => {
    s = (s + 0x6D2B79F5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Asked { type: QuestionType, content: QuestionContent, answer: AnswerKey }
const moved = <T>(list: T[] | undefined, order: number[]) => (list && list.length === order.length ? order.map(i => list[i]!) : list)

/**
 * A question as one try asks it: its options (or the right column of a matching) in another order
 * when `options` is on, with the key moved the same way. What is to be put in order is always mixed,
 * since it is written down in the right order. The same seed gives the same question, so showing,
 * marking and reviewing agree.
 */
export function arrange<T extends Asked>(q: T, seed: number, options = false): T {
  const list = q.type === 'order' ? q.content.uz.items : q.type === 'matching' ? q.content.uz.right : q.type === 'single' || q.type === 'multi' ? q.content.uz.options : undefined
  if (!list || list.length < 2 || (q.type !== 'order' && !options)) return q
  const field = q.type === 'order' ? 'items' as const : q.type === 'matching' ? 'right' as const : 'options' as const
  const straight = list.map((_, i) => i)
  const rand = seeded(seed)
  let order = shuffle(straight, rand)
  // Never handed over already solved.
  for (let k = 0; k < 8 && q.type === 'order' && order.every((v, i) => v === i); k++) order = shuffle(straight, rand)
  if (q.type === 'order' && order.every((v, i) => v === i)) order = [...straight].reverse()
  const now = (letter: string) => LETTERS[order.indexOf(LETTERS.indexOf(letter))] ?? letter
  const content = Object.fromEntries(Object.entries(q.content).map(([l, t]) => [l, t && { ...t, [field]: moved(t[field], order) }])) as QuestionContent
  const key = q.answer
  const answer: AnswerKey = key.kind === 'choice'
    ? { ...key, value: now(key.value) }
    : key.kind === 'choices'
      ? { ...key, value: key.value.map(now).sort() }
      : key.kind === 'order'
        ? { ...key, value: key.value.map(now) }
        : key.kind === 'parts'
          ? { ...key, value: Object.fromEntries(Object.entries(key.value).map(([k, v]) => [k, v.kind === 'choice' ? { ...v, value: now(v.value) } : v])) }
          : key
  return { ...q, content, answer }
}

/** The questions of a new try, in the order they will be asked. */
export function pickQuestions(ids: number[], s: Pick<ExerciseSettings, 'pick' | 'shuffleQuestions'>, rand = Math.random): number[] {
  if (s.pick === null || s.pick >= ids.length) return s.shuffleQuestions ? shuffle(ids, rand) : ids
  const some = shuffle(ids, rand).slice(0, s.pick)
  return s.shuffleQuestions ? some : ids.filter(id => some.includes(id))
}

/** What an exercise still needs before learners can have it, or null. */
export function exerciseGap(x: { form: ExerciseForm, questions: number, game: Activity | null, material: ExerciseMaterial | null }): string | null {
  if (x.form === 'game') return x.game ? null : 'Set up the practice.'
  if (x.form === 'reading' && !x.material?.passage?.uz) return 'Write the reading text.'
  if (x.form === 'listening' && !x.material?.audio) return 'Upload the recording.'
  return x.questions ? null : 'Add at least one question.'
}

export const FORM_NAMES: Record<ExerciseForm, string> = { quiz: 'Questions', reading: 'Reading', listening: 'Listening', game: 'Practice' }
export const FORM_ICONS: Record<ExerciseForm, string> = { quiz: 'i-lucide-pencil-line', reading: 'i-lucide-book-open-text', listening: 'i-lucide-headphones', game: 'i-lucide-dumbbell' }

/** An exercise's settings in a line for the teacher: "Pass 60% · 3 tries · 10 min". */
export function settingsLine(form: ExerciseForm, s: ExerciseSettings): string[] {
  if (form === 'game') return [s.pass ? `Pass ${s.pass}%` : 'Passed when finished', ...(s.tries ? [s.tries === 1 ? '1 try' : `${s.tries} tries`] : [])]
  return [
    s.pass ? `Pass ${s.pass}%` : 'Passed when finished',
    s.tries ? (s.tries === 1 ? '1 try' : `${s.tries} tries`) : 'Any number of tries',
    ...(s.minutes ? [`${s.minutes} min`] : []),
    ...(s.pick ? [`${s.pick} picked at random`] : []),
    ...(s.shuffleQuestions || s.shuffleOptions ? ['Mixed'] : []),
    { each: 'Answer after each question', end: 'Answers at the end', due: 'Answers after the due date', never: 'Answers never shown' }[s.answers]
  ]
}

/** Words in a written answer. */
export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
/** A written answer too short to send, or null. */
export const shortBy = (q: Pick<PublicQuestion, 'type' | 'words'>, given: unknown) => (q.type === 'essay' && q.words?.min && typeof given === 'string' ? Math.max(0, q.words.min - wordCount(given)) : 0)
