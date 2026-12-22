import type { Move, Round } from '@site/shared/utils/rounds'

/**
 * A game's part of the screen. It calls `onMove` with the learner's first complete move; the shell
 * checks it. `done` is set once it was checked: the game then shows how it should have been.
 */
export interface GameProps<R extends Round> {
  round: R
  done: { right: boolean } | null
  onMove: (move: Move) => void
}
