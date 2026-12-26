/** The outline of a first language course: what each unit teaches. build.ts makes lessons, tests and mock tests of it. */
import type { L } from '../kit'

/** A phrase in the language taught, in Uzbek, and in the third language (Russian for English, English for Russian). */
export type Phrase = [text: string, uz: string, other: string]
export interface TalkPlan {
  title: string
  phrases: Phrase[]
  /** The one rule of the unit, in a sentence or two. */
  rule: L
  /** A question and its answer. No other answer of the list may fit the question. */
  qa: [ask: string, reply: string][]
  /** A sentence with ____, the word that fits, and words that do not. */
  gaps: [sentence: string, right: string, wrong: string[], uz: string, other: string][]
  /** Sentences to put together. The capital letter and the last mark show where they begin and end. */
  order: Phrase[]
  groups?: { name: L, items: string[] }[]
  /** Also asks where a ball is, by a drawing: in, on and under the box. */
  places?: [inside: string, on: string, under: string]
}
export interface KidsUnit {
  title: L
  emoji: string
  words: { title: L, keys: string[] }[]
  talk: TalkPlan
  /** Capital letters met in this unit; none: the whole alphabet comes back. */
  letters: string[]
}
/** A part of the course, with a mock test of its units at the end. Later parts have harder games. */
export interface KidsPart { units: KidsUnit[] }
export interface KidsCourse {
  file: string
  seed: number
  lang: 'en' | 'ru'
  title: L
  description: L
  /** Every letter in order, with the words that show it. */
  alphabet: { up: string, low: string, words: string[], /** No word begins with it: the letter is looked for inside. */ inside?: boolean, /** A word without a picture. */ like?: string }[]
  /** The one level of the course. */
  level: { title: L, grade: number }
  parts: KidsPart[]
}
/** "A apple ball" to a letter and its words; "+" before them: the letter is inside. */
export const letters = (lines: string): KidsCourse['alphabet'] => lines.trim().split('\n').map((line) => {
  const [up, ...rest] = line.trim().split(' ')
  const inside = rest[0] === '+'
  const words = rest.filter(w => w !== '+' && !w.startsWith('='))
  const like = rest.find(w => w.startsWith('='))?.slice(1)
  return { up: up!, low: up!.toLowerCase(), words, ...(inside ? { inside } : {}), ...(like ? { like } : {}) }
})
