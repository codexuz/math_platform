/** What an outline says about a course; build.ts turns it into a file for Courses → Import. */
import type { L, Maker } from './kit'

export interface GamePlan { skill: 'numbers' | 'add' | 'subtract' | 'multiply' | 'divide' | 'fractions', max?: number, tables?: number[], dens?: number[] }
export interface LessonPlan { title: L, text: L, tasks: Maker[], game?: GamePlan }
export interface UnitPlan { title: L, emoji: string, lessons: LessonPlan[] }
export interface MockPlan { title: L, n: number, minutes: number }
/** A part of a course: its mock tests ask about its own units. */
export interface PartPlan { title: L, units: UnitPlan[], mocks: MockPlan[] }
export interface CoursePlan { file: string, emoji: string, seed: number, title: L, description: L, perLesson: number, perTest: number, /** Every lesson is open from the start. */ free?: boolean, /** The one level of the course; the grade is left out when it is for several. */ level: { title: L, grade: number | null }, parts: PartPlan[] }
