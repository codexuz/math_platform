/** The right answer in words, shown after a miss; null where the round itself shows it. */
import type { Round } from '@site/shared/utils/rounds'

function subset(values: number[], total: number): number[] | null {
  for (let bits = 1; bits < 1 << values.length; bits++) {
    const on = values.flatMap((_, i) => (bits & (1 << i) ? [i] : []))
    if (on.reduce((n, i) => n + values[i]!, 0) === total) return on
  }
  return null
}

export function solution(q: Round): string | null {
  if (q.game === 'build' && q.mode === 'order') return q.answer.join(q.join)
  if (q.game === 'build') return subset(q.tiles.map(t => t.value), q.total)?.map(i => q.tiles[i]!.label).join(' + ') ?? null
  if (q.game === 'balance') return `${q.left} = ${[...(q.right ? [q.right] : []), ...(subset(q.weights, q.leftValue - q.rightValue) ?? []).map(i => q.weights[i])].join(' + ')}`
  return null
}
