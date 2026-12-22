/**
 * Where the steps of the path stand. Four columns, walked from side to side, so each block touches
 * the corner of the one before it and its name has the free side. Heights follow from the number
 * of levels alone, so the list can open at any level without drawing the ones above it.
 */
export const BLOCK = 104
export const PAD = 20
const STEP = 90
const TAIL = 28
/** Room over the level to play next for its "Start" bubble. */
const BUBBLE = 44
export const CARD = 176
export const DIVIDER = 76

/** 0 1 2 3 2 1, again and again. */
export const column = (n: number) => [0, 1, 2, 3, 2, 1][n % 6]!
export const columnX = (col: number, width: number) => PAD + (col * (width - PAD * 2 - BLOCK)) / 3
export const headHeight = (current: boolean) => (current ? CARD : DIVIDER)
/** Top of the i-th block; `next` is the index of the level to play next, or -1. */
export const stepY = (i: number, next: number) => headHeight(next >= 0) + i * STEP + (next >= 0 && i >= next ? BUBBLE : 0)
/** A unit with its chest as the last step. */
export const unitHeight = (levels: number, next: number) => stepY(levels, next) + BLOCK + TAIL
