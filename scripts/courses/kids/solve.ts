import type { Move, Round } from '../../../shared/utils/rounds'

/** The right move of a round, as a learner makes it. */
export function solve(q: Round): Move | undefined {
  switch (q.game) {
    case 'meet': return []
    case 'choose': return q.right
    case 'truefalse': return Number(q.right)
    case 'write': return q.answers[0]
    case 'select': return q.right
    case 'sort': return q.cards.map(c => c.bin)
    case 'pairs': return q.left.map((_, i) => [i, q.right.findIndex(x => x.of === i)] as [number, number])
    case 'order': {
      const used = new Set<number>()
      return q.answer.map((a) => {
        const i = q.tiles.findIndex((t, k) => t === a && !used.has(k))
        used.add(i)
        return i
      })
    }
  }
}
