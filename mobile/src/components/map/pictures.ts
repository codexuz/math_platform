/** Made by scripts/dev/path-pictures.ts; do not edit by hand. */
export const BLOCKS = {
  play: { up: require('../../../assets/img/path/play.webp'), down: require('../../../assets/img/path/play-down.webp') },
  done: { up: require('../../../assets/img/path/done.webp'), down: require('../../../assets/img/path/done-down.webp') },
  check: { up: require('../../../assets/img/path/check.webp'), down: require('../../../assets/img/path/check-down.webp') },
  locked: { up: require('../../../assets/img/path/locked.webp'), down: require('../../../assets/img/path/locked-down.webp') },
  checkLocked: { up: require('../../../assets/img/path/checkLocked.webp'), down: require('../../../assets/img/path/checkLocked-down.webp') },
} as const
export const BLOCKS_DARK = {
  play: { up: require('../../../assets/img/path/play-dark.webp'), down: require('../../../assets/img/path/play-down-dark.webp') },
  done: { up: require('../../../assets/img/path/done-dark.webp'), down: require('../../../assets/img/path/done-down-dark.webp') },
  check: { up: require('../../../assets/img/path/check-dark.webp'), down: require('../../../assets/img/path/check-down-dark.webp') },
  locked: { up: require('../../../assets/img/path/locked-dark.webp'), down: require('../../../assets/img/path/locked-down-dark.webp') },
  checkLocked: { up: require('../../../assets/img/path/checkLocked-dark.webp'), down: require('../../../assets/img/path/checkLocked-down-dark.webp') },
} as const
export const ICONS = {
  'hash': { open: require('../../../assets/img/path/icon-hash-open.webp'), checkLocked: require('../../../assets/img/path/icon-hash-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-hash-checkLockedDark.webp') },
  'plus': { open: require('../../../assets/img/path/icon-plus-open.webp'), checkLocked: require('../../../assets/img/path/icon-plus-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-plus-checkLockedDark.webp') },
  'minus': { open: require('../../../assets/img/path/icon-minus-open.webp'), checkLocked: require('../../../assets/img/path/icon-minus-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-minus-checkLockedDark.webp') },
  'x': { open: require('../../../assets/img/path/icon-x-open.webp'), checkLocked: require('../../../assets/img/path/icon-x-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-x-checkLockedDark.webp') },
  'divide': { open: require('../../../assets/img/path/icon-divide-open.webp'), checkLocked: require('../../../assets/img/path/icon-divide-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-divide-checkLockedDark.webp') },
  'chart-pie': { open: require('../../../assets/img/path/icon-chart-pie-open.webp'), checkLocked: require('../../../assets/img/path/icon-chart-pie-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-chart-pie-checkLockedDark.webp') },
  'arrow-left-right': { open: require('../../../assets/img/path/icon-arrow-left-right-open.webp'), checkLocked: require('../../../assets/img/path/icon-arrow-left-right-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-arrow-left-right-checkLockedDark.webp') },
  'table-2': { open: require('../../../assets/img/path/icon-table-2-open.webp'), checkLocked: require('../../../assets/img/path/icon-table-2-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-table-2-checkLockedDark.webp') },
  'trophy': { open: require('../../../assets/img/path/icon-trophy-open.webp'), checkLocked: require('../../../assets/img/path/icon-trophy-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-trophy-checkLockedDark.webp') },
  'languages': { open: require('../../../assets/img/path/icon-languages-open.webp'), checkLocked: require('../../../assets/img/path/icon-languages-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-languages-checkLockedDark.webp') },
  'message-circle': { open: require('../../../assets/img/path/icon-message-circle-open.webp'), checkLocked: require('../../../assets/img/path/icon-message-circle-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-message-circle-checkLockedDark.webp') },
  'book-open': { open: require('../../../assets/img/path/icon-book-open-open.webp'), checkLocked: require('../../../assets/img/path/icon-book-open-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-book-open-checkLockedDark.webp') },
  'clipboard-check': { open: require('../../../assets/img/path/icon-clipboard-check-open.webp'), checkLocked: require('../../../assets/img/path/icon-clipboard-check-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-clipboard-check-checkLockedDark.webp') },
  'pencil-line': { open: require('../../../assets/img/path/icon-pencil-line-open.webp'), checkLocked: require('../../../assets/img/path/icon-pencil-line-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-pencil-line-checkLockedDark.webp') },
  'headphones': { open: require('../../../assets/img/path/icon-headphones-open.webp'), checkLocked: require('../../../assets/img/path/icon-headphones-checkLocked.webp'), checkLockedDark: require('../../../assets/img/path/icon-headphones-checkLockedDark.webp') },
  'lock': { open: require('../../../assets/img/path/icon-lock-open.webp'), locked: require('../../../assets/img/path/icon-lock-locked.webp'), lockedDark: require('../../../assets/img/path/icon-lock-lockedDark.webp') },
  'check': { open: require('../../../assets/img/path/icon-check-open.webp') },
} as const
export type IconName = keyof typeof ICONS
/** Before what a step says under its name. */
export const MARKS = {
  locked: require('../../../assets/img/path/mark-lock.webp'),
  premium: require('../../../assets/img/path/mark-crown.webp'),
  continue: require('../../../assets/img/path/mark-play.webp'),
  start: require('../../../assets/img/path/mark-play.webp'),
} as const
/** By how many are earned. */
export const STARS = [require('../../../assets/img/path/stars-0.webp'), require('../../../assets/img/path/stars-1.webp'), require('../../../assets/img/path/stars-2.webp'), require('../../../assets/img/path/stars-3.webp')] as const
export const STARS_DARK = [require('../../../assets/img/path/stars-0-dark.webp'), require('../../../assets/img/path/stars-1-dark.webp'), require('../../../assets/img/path/stars-2-dark.webp'), require('../../../assets/img/path/stars-3-dark.webp')] as const
