/**
 * What the app and the website draw the same way: where the steps of the path stand, their colours,
 * and what a round shows. Imported by name (not auto-imported): '#shared/look' on the website,
 * '@site/shared/look' in the app.
 */
import type { PathLesson, PathUnit } from './utils/path'
import type { Round } from './utils/rounds'
import { languageOf } from './utils/languages'
import { plain } from './utils/rounds'

// ---------- The path ----------

/**
 * Four columns, walked from side to side, so each block touches the corner of the one before it
 * and its name has the free side. Heights follow from the number of levels alone, so the path can
 * open at any level without drawing the ones above it.
 */
export const BLOCK = 104
export const PAD = 20
const STEP = 90
const TAIL = 28
/** Room over the level to play next for its "Start" bubble. */
const BUBBLE = 44
export const CARD = 176
/** The same card on the units before and after it. */
export const CARD_SMALL = 128
/** The widest the path gets. */
export const PATH_WIDTH = 560

/** 0 1 2 3 2 1, again and again. */
export const column = (n: number) => [0, 1, 2, 3, 2, 1][n % 6]!
export const columnX = (col: number, width: number) => PAD + (col * (width - PAD * 2 - BLOCK)) / 3
export const headHeight = (current: boolean) => (current ? CARD : CARD_SMALL)
/** Top of the i-th block; `next` is the index of the level to play next, or -1. */
export const stepY = (i: number, next: number) => headHeight(next >= 0) + i * STEP + (next >= 0 && i >= next ? BUBBLE : 0)
/** A unit with its chest as the last step. */
export const unitHeight = (levels: number, next: number) => stepY(levels, next) + BLOCK + TAIL

/** Each unit with how many steps come before it and which of its steps is next to play (-1: none here). */
export interface PathRow { unit: PathUnit, /** Its place in the level, from 1. */ order: number, first: number, next: number }
export function pathRows(units: PathUnit[]): PathRow[] {
  const open = (l: PathLesson) => l.state === 'open' && !l.premium
  const at = units.findIndex(u => u.lessons.some(open))
  let first = 0
  return units.map((unit, i) => {
    const row = { unit, order: i + 1, first, next: i === at ? unit.lessons.findIndex(open) : -1 }
    first += unit.lessons.length
    return row
  })
}

/** The colours of the units' cards, one after another: the card and its lower edge. White text reads on all of them. */
const UNIT_PAINT = [['#7c3aed', '#5b21b6'], ['#2563eb', '#1e40af'], ['#0f766e', '#115e59'], ['#be185d', '#9d174d'], ['#b45309', '#92400e']] as const
const UNIT_SHUT = ['#6b6580', '#4f4a62'] as const
/** A unit none of whose steps is open yet. */
export const isUnitShut = (u: PathUnit) => u.lessons.length > 0 && u.lessons.every(l => l.state === 'locked')
export const unitPaint = (u: PathUnit, order: number) => (isUnitShut(u) ? UNIT_SHUT : UNIT_PAINT[(order - 1) % UNIT_PAINT.length]!)

export type Tone = 'play' | 'done' | 'check' | 'locked' | 'checkLocked'
export interface Paint { top: string, shine: string, left: string, right: string, icon: string }
export const PAINT: Record<Tone, Paint> = {
  play: { top: '#8b4dff', shine: '#9d68ff', left: '#6d28d9', right: '#4c1d95', icon: '#ffffff' },
  done: { top: '#1fc77f', shine: '#41d596', left: '#0a9a5b', right: '#057045', icon: '#ffffff' },
  check: { top: '#ffb92e', shine: '#ffca5c', left: '#e08c00', right: '#b56a00', icon: '#ffffff' },
  locked: { top: '#eceaf3', shine: '#f5f4f9', left: '#d3cfe0', right: '#bdb8ce', icon: '#a09ab5' },
  checkLocked: { top: '#f6ead0', shine: '#fbf3e1', left: '#e3d2ab', right: '#cfba8b', icon: '#c0a76f' }
}
export const PAINT_DARK: Partial<Record<Tone, Paint>> = {
  locked: { top: '#3a3550', shine: '#443e5c', left: '#2b2740', right: '#211d33', icon: '#8a84a3' },
  checkLocked: { top: '#4d432e', shine: '#584d35', left: '#3a3222', right: '#2c2619', icon: '#a08c5c' }
}
export const isShut = (l: PathLesson) => l.state === 'locked' || l.premium
const isCheck = (l: PathLesson) => l.kind !== 'lesson'
/** Violet to play, green done, amber a review or a test, grey (or beige) locked. */
export const toneOf = (l: PathLesson): Tone => isShut(l)
  ? (isCheck(l) ? 'checkLocked' : 'locked')
  : isCheck(l) ? 'check' : l.state === 'done' ? 'done' : 'play'

/** What a step says under its name: finished ones show their stars, the one to play next has its "Start" bubble. */
export const stepSays = (l: PathLesson, current: boolean): 'locked' | 'premium' | 'continue' | 'start' | null =>
  l.state === 'done' || current ? null : l.premium ? 'premium' : l.state === 'locked' ? 'locked' : l.percent ? 'continue' : 'start'

// ---------- Rounds ----------

/** The right answer in words, for the panel under a round that went wrong; null where the round itself shows it. */
export function solution(q: Round, words: { yes: string, no: string }): string | null {
  if (q.note) return q.note
  if (q.game === 'choose') return q.options[q.right]!.label
  if (q.game === 'truefalse') return q.right ? words.yes : words.no
  if (q.game === 'select') return q.right.map(i => q.options[i]!.label).join(', ')
  if (q.game === 'order') return q.answer.join(q.join)
  if (q.game === 'write') return q.answers[0]!
  return null
}
/** The letters of a language that an ordinary keyboard hides, to tap in while writing. */
export const extraLetters = (lang: string | undefined) => [...(lang && languageOf(lang).letters) || '']

/** A label in parts: text, a fraction to draw as one, or the place the answer goes. */
export type LabelPart = { text: string } | { over: string, under: string } | { hole: true }
export function labelParts(label: string): LabelPart[] {
  return label.split(/(\d+\/\d+|____|(?<=^|\s)\?(?=$|[\s,]))/).filter(Boolean).map((p) => {
    const f = /^(\d+)\/(\d+)$/.exec(p)
    return f ? { over: f[1]!, under: f[2]! } : p === '____' || p === '?' ? { hole: true } : { text: p }
  })
}
/** What belongs in the hole of a question, once it is answered. */
export const holeAnswer = (q: Round): string | null => (q.game === 'choose' ? q.options[q.right]!.label : q.game === 'write' ? q.answers[0]! : null)
/** Numbers and other short answers stand two in a row, longer ones under each other. */
export const inTwos = (q: Round) => 'options' in q && q.options.every(o => o.label.length <= 9 && !o.sub)

/** Under this width (px) two of the longer ones do not fit beside each other. */
export const NARROW = 360
export const longish = (q: Round) => 'options' in q && q.options.some(o => o.label.length > 5)

/** The words that were written, each with whether it is one of the right answer's, in its order. */
export function markWords(given: string, right: string): { text: string, right: boolean }[] {
  const a = given.trim().split(/\s+/).filter(Boolean)
  const b = right.split(/\s+/).map(plain)
  const n = a.map(plain)
  // The longest run of words both have in the same order.
  const len = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) len[i]![j] = n[i] === b[j] ? len[i + 1]![j + 1]! + 1 : Math.max(len[i + 1]![j]!, len[i]![j + 1]!)
  let j = 0
  return a.map((text, i) => {
    while (j < b.length && n[i] !== b[j] && len[i]![j] === len[i]![j + 1]) j++
    const hit = j < b.length && n[i] === b[j]
    if (hit) j++
    return { text, right: hit }
  })
}
