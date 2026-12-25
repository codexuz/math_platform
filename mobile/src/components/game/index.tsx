/** The answers of a round. */
import type { Move, Round } from '@site/shared/utils/rounds'
import { ChooseGame } from './choose'
import { MeetGame } from './meet'
import { OrderGame } from './order'
import { PairsGame } from './pairs'
import { SortGame } from './sort'
import { WriteGame } from './write'

export function Game({ round, done, onMove }: { round: Round, done: { right: boolean } | null, onMove: (m: Move) => void }) {
  const p = { done, onMove }
  switch (round.game) {
    case 'meet': return <MeetGame round={round} {...p} />
    case 'pairs': return <PairsGame round={round} {...p} />
    case 'sort': return <SortGame round={round} {...p} />
    case 'order': return <OrderGame round={round} {...p} />
    case 'write': return <WriteGame round={round} {...p} />
    default: return <ChooseGame round={round} {...p} />
  }
}
