/**
 * The exams and tracks the platform prepares for. Names and descriptions are translated
 * (i18n: exams.{key}.*).
 *
 * The app now prepares for the specialised schools only: the Presidential schools, Al-Xorazmiy
 * and Mirzo Ulug'bek. `ms`, `sat` and `kids` stay in the type so older rows still read, but
 * they are not offered (see `PREP_EXAMS`).
 */
export type ExamKey = 'pm' | 'ax' | 'mu' | 'ms' | 'sat' | 'kids'
export type PrepExam = 'pm' | 'ax' | 'mu'

export interface ExamDef {
  key: ExamKey
  /** Short label for the switcher. */
  short: string
  grades: [number, number]
  icon: string
  /** A picture made for this exam (public/img/prep). */
  image: string
  /** Tailwind classes for the exam's tile: background, text and a ring. */
  tone: string
  /** A scale for current and target scores, or null when the exam has no single score. */
  scale: { min: number, max: number, step: number, unit: string } | null
}

/** Every exam is scored as a percentage of the marks, as the schools publish results. */
const PERCENT = { min: 0, max: 100, step: 5, unit: '%' }

export const EXAMS: ExamDef[] = [
  { key: 'pm', short: 'PM', grades: [4, 8], icon: 'i-lucide-landmark', image: '/img/prep/school-pm.webp', tone: 'bg-violet-600 text-white', scale: PERCENT },
  { key: 'ax', short: 'AX', grades: [4, 8], icon: 'i-lucide-sigma', image: '/img/prep/school-ax.webp', tone: 'bg-orange-600 text-white', scale: PERCENT },
  { key: 'mu', short: 'MU', grades: [4, 8], icon: 'i-lucide-telescope', image: '/img/prep/school-mu.webp', tone: 'bg-fuchsia-600 text-white', scale: PERCENT }
]

export const PREP_EXAMS: PrepExam[] = ['pm', 'ax', 'mu']

export const examByKey = (key: string | null | undefined) => EXAMS.find(e => e.key === key)
export const isExamKey = (v: unknown): v is PrepExam => typeof v === 'string' && (PREP_EXAMS as string[]).includes(v)
/** A stored exam key as one the app offers; older accounts (Milliy sertifikat) land on PM. */
export const prepExam = (v: unknown): PrepExam => (isExamKey(v) ? v : 'pm')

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
