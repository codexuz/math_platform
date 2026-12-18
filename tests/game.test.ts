import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answerPoints, badgeLevel, botResult, compareTask, daysBetween, longestRun, fillN, makePin, periodStart, pickQuests, speedTask, streakAfter, trueFalseTask, visibleStreak, weekStart } from '../shared/utils/game'

/** A seeded random source, so the generators are tested on the same numbers every run. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

test('streaks: freezes cover missed days', () => {
  assert.deepEqual(streakAfter(null, '2026-12-17', 0, 0), { streak: 1, used: 0 })
  assert.deepEqual(streakAfter('2026-12-17', '2026-12-17', 4, 0), { streak: 4, used: 0 })
  assert.deepEqual(streakAfter('2026-12-16', '2026-12-17', 4, 0), { streak: 5, used: 0 })
  assert.deepEqual(streakAfter('2026-12-14', '2026-12-17', 4, 2), { streak: 5, used: 2 })
  assert.deepEqual(streakAfter('2026-12-13', '2026-12-17', 4, 2), { streak: 1, used: 0 })
  assert.equal(visibleStreak('2026-12-15', '2026-12-17', 6, 0), 0)
  assert.equal(visibleStreak('2026-12-15', '2026-12-17', 6, 1), 6)
  assert.equal(daysBetween('2026-12-31', '2027-01-02'), 2)
})

test('ranking periods', () => {
  assert.equal(weekStart('2026-12-17'), '2026-12-14') // Thursday
  assert.equal(weekStart('2026-12-20'), '2026-12-14') // Sunday
  assert.equal(periodStart('day', '2026-12-17'), '2026-12-17')
  assert.equal(periodStart('week', '2026-12-17'), '2026-12-14')
  assert.equal(periodStart('month', '2026-12-17'), '2026-12-01')
  assert.equal(periodStart('year', '2026-12-17'), '2026-01-01')
})

test('daily tasks: admin-set, daily ones first, the rest rotate, stable per student and day', () => {
  const defs = [
    { id: 1, daily: true, active: true, position: 0 },
    { id: 2, daily: false, active: true, position: 1 },
    { id: 3, daily: false, active: true, position: 2 },
    { id: 4, daily: false, active: false, position: 3 },
    { id: 5, daily: false, active: true, position: 4 },
    { id: 6, daily: false, active: true, position: 5 }
  ]
  const a = pickQuests(defs, '2026-12-17', 5, 3)
  assert.equal(a.length, 3)
  assert.equal(a[0]!.id, 1)
  assert.ok(a.every(q => q.id !== 4), 'switched-off tasks are never picked')
  assert.notEqual(a[1]!.id, a[2]!.id)
  assert.deepEqual(pickQuests(defs, '2026-12-17', 5, 3), a)
  const days = new Set(Array.from({ length: 10 }, (_, i) => pickQuests(defs, `2026-12-${10 + i}`, 5, 3).map(q => q.id).join()))
  assert.ok(days.size > 1, 'the rotating tasks change from day to day')
  assert.equal(pickQuests(defs, '2026-12-17', 5, 10).length, 5)
  assert.equal(pickQuests(defs.map(d => ({ ...d, daily: true })), '2026-12-17', 5, 2).length, 5, 'every daily task shows')
  assert.equal(pickQuests([], '2026-12-17', 5).length, 0)
  assert.equal(fillN('{n} XP to‘plang', 50), '50 XP to‘plang')
  assert.equal(longestRun([true, true, false, true, true, true]), 3)
})

test('contest points: right and fast earns more', () => {
  assert.equal(answerPoints(false, 1000, 30_000), 0)
  assert.equal(answerPoints(true, 0, 30_000), 150)
  assert.equal(answerPoints(true, 15_000, 30_000), 125)
  assert.equal(answerPoints(true, 40_000, 30_000), 100)
  assert.match(makePin(seeded(1)), /^\d{6}$/)
  const bot = botResult(5, 25_000, seeded(7))
  assert.ok(bot.correct >= 0 && bot.correct <= 5)
  assert.ok(bot.score >= bot.correct * 100 && bot.score <= bot.correct * 150)
})

test('quick games: tasks are right', () => {
  const rand = seeded(42)
  for (let level = 0; level < 30; level++) {
    const s = speedTask(level, rand)

    const value = Function(`return ${s.text.replace('×', '*').replace('÷', '/').replace('−', '-')}`)() as number
    assert.equal(value, s.answer, s.text)
    assert.ok(Number.isInteger(s.answer) && s.answer >= 0)
    const tf = trueFalseTask(level, rand)
    const [lhs, rhs] = tf.text.split(' = ')
    const real = Function(`return ${lhs!.replace('×', '*').replace('÷', '/').replace('−', '-')}`)() as number
    assert.equal(real === Number(rhs), tf.truth, tf.text)
    const c = compareTask(level, rand)
    assert.ok(['<', '=', '>'].includes(c.answer))
  }
})

test('achievements', () => {
  assert.deepEqual(badgeLevel([3, 7, 30], 0), { level: 0, next: 3 })
  assert.deepEqual(badgeLevel([3, 7, 30], 8), { level: 2, next: 30 })
  assert.deepEqual(badgeLevel([3, 7, 30], 40), { level: 3, next: null })
})
