import assert from 'node:assert/strict'
import { test } from 'node:test'
import { standingIn, toStandings, topOf } from '../server/utils/standings'

/** What the ranking means, worked out the slow way: everyone sorted, with the learner's XP of now. */
function slow(rows: { userId: number, xp: number }[], me: number, xp: number) {
  const all = [...rows.filter(r => r.userId !== me), ...(xp > 0 ? [{ userId: me, xp }] : [])].sort((a, b) => b.xp - a.xp || a.userId - b.userId)
  const i = all.findIndex(r => r.userId === me)
  return { rank: i < 0 ? null : i + 1, players: all.length, all: all.map((r, n) => ({ ...r, rank: n + 1 })) }
}

test('a learner is placed by the XP of now among totals read a little earlier', () => {
  let seed = 7
  const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n
  for (let round = 0; round < 300; round++) {
    const rows = Array.from({ length: rand(12) }, (_, i) => ({ userId: i * 2 + 1, xp: 1 + rand(6) }))
    const s = toStandings(rows)
    for (let me = 0; me < 26; me += 1 + rand(3)) {
      for (const xp of [0, 1 + rand(8)]) {
        const want = slow(rows, me, xp)
        assert.deepEqual(standingIn(s, me, xp), { rank: want.rank, players: want.players })
        for (const size of [0, 3, 50]) assert.deepEqual(topOf(s, me, xp, size), want.all.slice(0, size))
      }
    }
  }
})
