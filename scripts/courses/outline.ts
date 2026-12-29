/** Short names for writing an outline: a unit and its lessons. */
import type { L as Text, Maker } from './kit'
import type { GamePlan, LessonPlan, UnitPlan } from './plan'

export const L = (title: Text, text: Text, game: GamePlan | undefined, ...tasks: (Maker | { make: Maker })[]): LessonPlan => ({ title, text, game, tasks: tasks.map(t => (typeof t === 'function' ? t : t.make)) })
export const U = (title: Text, emoji: string, ...lessons: LessonPlan[]): UnitPlan => ({ title, emoji, lessons })
