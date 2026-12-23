/**
 * Everyone's place by XP, kept free of Nuxt so tests can import it. The totals are read once for all
 * and shared for a short while; the one who asks is placed by the XP they have right now.
 */
export interface Standings {
  /** Learners with XP in the period, best first; the same XP goes by id. */
  ids: number[]
  xp: number[]
  /** Where each learner stands in the lists above. */
  at: Map<number, number>
}

export function toStandings(rows: { userId: number, xp: number }[]): Standings {
  const sorted = [...rows].sort((a, b) => b.xp - a.xp || a.userId - b.userId)
  return { ids: sorted.map(r => r.userId), xp: sorted.map(r => r.xp), at: new Map(sorted.map((r, i) => [r.userId, i])) }
}

/** The learner's rank with `xp` (null without any) and how many have XP, them included. */
export function standingIn(s: Standings, userId: number, xp: number): { rank: number | null, players: number } {
  const old = s.at.get(userId)
  const others = s.ids.length - (old === undefined ? 0 : 1)
  if (xp <= 0) return { rank: null, players: others }
  let lo = 0
  let hi = s.ids.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (s.xp[mid]! > xp || (s.xp[mid] === xp && s.ids[mid]! < userId)) lo = mid + 1
    else hi = mid
  }
  // Their own older total is not somebody ahead of them.
  return { rank: lo + (old !== undefined && old < lo ? 0 : 1), players: others + 1 }
}

/** The best `size`, with the learner at the place their XP gives them now. */
export function topOf(s: Standings, userId: number, xp: number, size: number): { userId: number, xp: number, rank: number }[] {
  const { rank } = standingIn(s, userId, xp)
  const rows: { userId: number, xp: number }[] = []
  for (let i = 0; i < s.ids.length && rows.length < size; i++) if (s.ids[i] !== userId) rows.push({ userId: s.ids[i]!, xp: s.xp[i]! })
  if (rank !== null && rank <= size) rows.splice(rank - 1, 0, { userId, xp })
  return rows.slice(0, size).map((r, i) => ({ ...r, rank: i + 1 }))
}
