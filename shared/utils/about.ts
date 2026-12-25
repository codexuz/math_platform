/**
 * What a learner says about themselves, one question a page: gender, date of birth, region, district,
 * school and grade. The website, the app and the server share these rules; covered by tests/about.test.ts.
 */
import { MAX_GRADE } from './audience'
import { regionByCode } from './regions'

export const GENDERS = ['girl', 'boy'] as const
export type Gender = typeof GENDERS[number]

/** The questions, in the order they are asked. */
export const ABOUT_STEPS = ['gender', 'birth', 'region', 'district', 'school', 'grade'] as const
export type AboutStep = typeof ABOUT_STEPS[number]
export interface About {
  gender: Gender | null
  /** YYYY-MM-DD */
  birthDate: string | null
  /** A code of shared/utils/regions.ts. */
  region: string | null
  district: string | null
  school: string | null
  /** As typed; `isAnswered` says whether there is such a grade. */
  grade: number | null
}
/** The number in a typed grade, or null while there is none. */
export const gradeOf = (typed: string) => Number(typed.replace(/\D/g, '')) || null
export const NO_ANSWERS: About = { gender: null, birthDate: null, region: null, district: null, school: null, grade: null }

export const SCHOOL_MAX = 80
const YOUNGEST = 4
const OLDEST = 80
/** Years a learner can be born in, the latest first. */
export const birthYears = (today = new Date()) => Array.from({ length: OLDEST - YOUNGEST + 1 }, (_, i) => today.getFullYear() - YOUNGEST - i)
/** The days a month has; 31 until the month is known, 29 in February until the year is. */
export const daysIn = (year: number | null, month: number | null) => (month ? new Date(Date.UTC(year ?? 2024, month, 0)).getUTCDate() : 31)
export const dateOf = (year: number, month: number, day: number) => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
export const partsOf = (date: string | null): DateParts => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? '')
  return { year: m ? Number(m[1]) : null, month: m ? Number(m[2]) : null, day: m ? Number(m[3]) : null }
}
/** 07.03.2016, short enough for a row. */
export const shortDate = (date: string | null) => date && date.split('-').reverse().join('.')
export const DATE_PARTS = ['day', 'month', 'year'] as const
export type DatePart = typeof DATE_PARTS[number]
export type DateParts = Record<DatePart, number | null>
/** A date with one part changed; a day the month does not have becomes its last one. */
export function withPart(date: DateParts, part: DatePart, value: number | null): DateParts {
  const d = { ...date, [part]: value }
  return { ...d, day: d.day && Math.min(d.day, daysIn(d.year, d.month)) }
}
/** The date once all its parts are chosen. */
export const wholeDate = (d: DateParts) => (d.year && d.month && d.day ? dateOf(d.year, d.month, d.day) : null)
/** A real day on which a learner can have been born. */
export function isBirthDate(date: string | null | undefined, today = new Date()): boolean {
  const { year, month, day } = partsOf(date ?? null)
  if (!year || !month || !day || month > 12 || day > daysIn(year, month)) return false
  return birthYears(today).includes(year)
}

/** Whether a question has its answer. */
export function isAnswered(step: AboutStep, a: About): boolean {
  switch (step) {
    case 'gender': return !!a.gender
    case 'birth': return isBirthDate(a.birthDate)
    case 'region': return !!regionByCode(a.region)
    case 'district': return !!a.district && !!regionByCode(a.region)?.districts.includes(a.district)
    case 'school': return (a.school?.trim().length ?? 0) > 0
    case 'grade': return !!a.grade && Number.isInteger(a.grade) && a.grade >= 1 && a.grade <= MAX_GRADE
  }
}
/** A changed region empties the district: it belongs to the one before. */
export const withRegion = (a: About, region: string): About => (a.region === region ? a : { ...a, region, district: null })
