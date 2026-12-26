import assert from 'node:assert/strict'
import { test } from 'node:test'
import { currentStreak, markAnswer, nextStreak, questionProblem, scoreTest, toPublic } from '../shared/utils/bank'
import { tashkentDay } from '../shared/utils/day'
import { normalizePhone } from '../shared/utils/phone'

const right = (share: number, points = 1) => ({ share, points })
test('a test is scored in per cent, partly right answers by their share', () => {
  assert.deepEqual(scoreTest([right(1), right(1), right(1), right(1)]), { raw: 4, max: 4, scaled: 100 })
  assert.deepEqual(scoreTest([right(1), right(0.5), right(0)]), { raw: 1.5, max: 3, scaled: 50 })
  assert.deepEqual(scoreTest([]), { raw: 0, max: 0, scaled: 0 })
})

test('a question with more points weighs more', () => {
  assert.deepEqual(scoreTest([right(1, 3), right(0)]), { raw: 3, max: 4, scaled: 75 })
  assert.deepEqual(scoreTest([right(0, 3), right(1)]), { raw: 1, max: 4, scaled: 25 })
  assert.deepEqual(scoreTest([{ share: 1 }, { share: 0 }]), { raw: 1, max: 2, scaled: 50 }, 'one point each unless set')
})

test('answers are marked, parts partly', () => {
  assert.deepEqual(markAnswer({ kind: 'choice', value: 'B' }, 'B'), { correct: true, share: 1 })
  assert.deepEqual(markAnswer({ kind: 'choice', value: 'B' }, 'C'), { correct: false, share: 0 })
  assert.equal(markAnswer({ kind: 'number', value: '0.75' }, '3/4').correct, true)
  assert.equal(markAnswer({ kind: 'expression', value: '2x+2' }, '2(x+1)').correct, true)
  const two = markAnswer({ kind: 'parts', value: { a: { kind: 'number', value: '3' }, b: { kind: 'expression', value: 'x^2' } } }, { a: '3', b: 'x*x+1' })
  assert.equal(two.correct, false)
  assert.equal(two.share, 0.5)
  assert.deepEqual(two.parts, { a: true, b: false })
  assert.deepEqual(markAnswer({ kind: 'choice', value: 'A' }, null), { correct: false, share: 0 })
  assert.deepEqual(markAnswer({ kind: 'number', value: '1' }, '  '), { correct: false, share: 0 })
})

test('streaks grow on consecutive days and reset after a gap', () => {
  assert.equal(nextStreak(null, '2026-12-17', 0), 1)
  assert.equal(nextStreak('2026-12-16', '2026-12-17', 4), 5)
  assert.equal(nextStreak('2026-12-17', '2026-12-17', 5), 5)
  assert.equal(nextStreak('2026-12-14', '2026-12-17', 9), 1)
  assert.equal(nextStreak('2026-12-31', '2027-01-01', 2), 3)
  assert.equal(currentStreak('2026-12-16', '2026-12-17', 4), 4)
  assert.equal(currentStreak('2026-12-15', '2026-12-17', 4), 0)
  assert.equal(currentStreak(null, '2026-12-17', 0), 0)
})

test('the day is counted in Tashkent time', () => {
  assert.equal(tashkentDay(new Date('2026-12-17T18:59:00Z')), '2026-12-17')
  assert.equal(tashkentDay(new Date('2026-12-17T19:00:00Z')), '2026-12-18')
})

test('phone numbers are normalised to +998', () => {
  assert.equal(normalizePhone('+998 90 123-45-67'), '+998901234567')
  assert.equal(normalizePhone('901234567'), '+998901234567')
  assert.equal(normalizePhone('998901234567'), '+998901234567')
  assert.equal(normalizePhone('12345'), null)
  assert.equal(normalizePhone('+7 901 234 56 78'), null)
})

test('the question checker catches broken questions', () => {
  const single = (options: string[], value = 'A') => questionProblem('single', { uz: { stem: '2+2?', options } }, { kind: 'choice', value })
  assert.equal(single(['4', '5', '6', '7']), null)
  assert.match(single(['4', '4', '6', '7'])!, /same/)
  assert.match(single(['4', '5'], 'C')!, /right option/)
  assert.match(questionProblem('single', { uz: { stem: ' ', options: ['1', '2'] } }, { kind: 'choice', value: 'A' })!, /Uzbek/)
  assert.match(questionProblem('single', { uz: { stem: 'q', options: ['1', '2', '3'] }, ru: { stem: 'q', options: ['1', '2'] } }, { kind: 'choice', value: 'A' })!, /same number/)
  assert.equal(questionProblem('number', { uz: { stem: 'x?' } }, { kind: 'number', value: '-2,5' }), null)
  assert.match(questionProblem('number', { uz: { stem: 'x?' } }, { kind: 'number', value: 'abc' })!, /number/)
  const parts = [{ key: 'a', label: 'a' }, { key: 'b', label: 'b' }]
  assert.equal(questionProblem('two_part', { uz: { stem: 's', parts } }, { kind: 'parts', value: { a: { kind: 'number', value: '1' }, b: { kind: 'expression', value: 'x+1' } } }), null)
  assert.match(questionProblem('two_part', { uz: { stem: 's', parts } }, { kind: 'parts', value: { a: { kind: 'number', value: '1' } } })!, /Part b/)
  const m = { stem: 'Match', left: ['x', 'y'], right: ['1', '2', '3'] }
  assert.equal(questionProblem('matching', { uz: m }, { kind: 'parts', value: { 1: { kind: 'choice', value: 'C' }, 2: { kind: 'choice', value: 'A' } } }), null)
  assert.match(questionProblem('matching', { uz: m }, { kind: 'parts', value: { 1: { kind: 'choice', value: 'C' } } })!, /Item 2/)
})

test('public questions carry no answers and fall back to Uzbek', () => {
  const q = toPublic({ id: 1, type: 'single', points: 2, content: { uz: { stem: 'Savol', options: ['a', 'b'], solution: 'secret' } } }, 'ru')
  assert.deepEqual(q, { id: 1, type: 'single', points: 2, stem: 'Savol', options: ['a', 'b'] })
})
