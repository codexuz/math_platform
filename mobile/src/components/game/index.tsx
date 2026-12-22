/** The game for a round. */
import type { Move, Round } from '@site/shared/utils/rounds'
import { BalanceGame } from './balance'
import { OrderGame } from './build-order'
import { SumGame } from './build-sum'
import { CatchGame } from './catch'
import { MeetGame } from './meet'
import { PairsGame } from './pairs'
import { PlaceGame } from './place'
import { SortGame } from './sort'

export function Game({ round, done, onMove }: { round: Round, done: { right: boolean } | null, onMove: (m: Move) => void }) {
  const p = { done, onMove }
  switch (round.game) {
    case 'meet': return <MeetGame round={round} {...p} />
    case 'pairs': return <PairsGame round={round} {...p} />
    case 'catch': return <CatchGame round={round} {...p} />
    case 'sort': return <SortGame round={round} {...p} />
    case 'place': return <PlaceGame round={round} {...p} />
    case 'balance': return <BalanceGame round={round} {...p} />
    case 'build': return round.mode === 'sum' ? <SumGame round={round} {...p} /> : <OrderGame round={round} {...p} />
  }
}
