/**
 * The exams and tracks the platform prepares for. Names and descriptions are translated
 * (i18n: exams.{key}.*); formats are data in the admin's exam templates, not here.
 */
export type ExamKey = 'ms' | 'sat' | 'pm' | 'ax' | 'kids'

export interface ExamDef {
  key: ExamKey
  /** Short label for the switcher. */
  short: string
  grades: [number, number]
  icon: string
  /** Tailwind classes for the exam's tile: background, text and a ring. */
  tone: string
  /** A scale for current and target scores, or null when the exam has no single score. */
  scale: { min: number, max: number, step: number, unit: string } | null
}

export const EXAMS: ExamDef[] = [
  { key: 'ms', short: 'MS', grades: [9, 11], icon: 'i-lucide-award', tone: 'bg-dodger-500 text-white', scale: { min: 0, max: 100, step: 1, unit: '%' } },
  { key: 'sat', short: 'SAT', grades: [9, 12], icon: 'i-lucide-globe-2', tone: 'bg-violet-500 text-white', scale: { min: 200, max: 800, step: 10, unit: '' } },
  { key: 'pm', short: 'PM', grades: [4, 8], icon: 'i-lucide-landmark', tone: 'bg-emerald-500 text-white', scale: null },
  { key: 'ax', short: 'AX', grades: [4, 8], icon: 'i-lucide-sigma', tone: 'bg-orange-500 text-white', scale: null },
  { key: 'kids', short: '1–4', grades: [1, 4], icon: 'i-lucide-blocks', tone: 'bg-sun-400 text-ink', scale: null }
]

export const examByKey = (key: string | null | undefined) => EXAMS.find(e => e.key === key)
export const isExamKey = (v: unknown): v is ExamKey => typeof v === 'string' && EXAMS.some(e => e.key === v)

/** What a student chose during onboarding. Kept in a cookie until accounts exist. */
export interface Goal {
  exams: ExamKey[]
  exam: ExamKey
  grade: number
  date: string | null
  target: number | null
  current: number | null
  name: string
}
