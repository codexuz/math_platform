import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TemplateScale, TemplateSection } from '../shared/utils/bank'
import { currentStreak, markAnswer, nextMastery, nextStreak, normalizePhone, questionProblem, scoreTest, tashkentDay, toPublic } from '../shared/utils/bank'

const MS: TemplateSection[] = [
  { from: 1, to: 32, type: 'single', points: 1, label: { uz: 'Test' } },
  { from: 33, to: 35, type: 'matching', points: 2, label: { uz: 'Moslashtirish' } },
  { from: 36, to: 45, type: 'two_part', points: 3, label: { uz: 'Yozma' } }
]
const SCALE: TemplateScale = { max: 75, pass: 46, bands: [{ label: 'A+', min: 70 }, { label: 'A', min: 65 }, { label: 'B+', min: 60 }, { label: 'B', min: 55 }, { label: 'C+', min: 50 }, { label: 'C', min: 46 }] }

test('a perfect paper scores the top of the scale', () => {
  const s = scoreTest(MS, SCALE, Array(45).fill(1))
  assert.equal(s.raw, 68)
  assert.equal(s.max, 68)
  assert.equal(s.scaled, 75)
  assert.equal(s.band, 'A+')
  assert.deepEqual(s.bySection.map(x => [x.points, x.max]), [[32, 32], [6, 6], [30, 30]])
})

test('blank and partial answers count by share, and low scores have no band', () => {
  const shares = Array(45).fill(0)
  shares[0] = 1
  shares[35] = 0.5
  const s = scoreTest(MS, SCALE, shares)
  assert.equal(s.raw, 2.5)
  assert.equal(s.band, null)
  assert.equal(scoreTest(MS, SCALE, []).scaled, 0)
})

test('bands follow the scaled score', () => {
  const at = (right: number) => scoreTest(MS, SCALE, Array.from({ length: 45 }, (_, i) => (i < right ? 1 : 0)))
  assert.equal(at(32).band, null)
  const c = scoreTest(MS, SCALE, [...Array(32).fill(1), 1, 1, 1, ...Array(10).fill(0)])
  assert.equal(c.raw, 38)
  assert.equal(c.band, null)
  const withWritten = scoreTest(MS, SCALE, [...Array(32).fill(1), 1, 1, 1, 1, 1, ...Array(8).fill(0)])
  assert.equal(withWritten.raw, 44)
  assert.equal(withWritten.band, 'C')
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

test('mastery moves toward results and stays in 0–1', () => {
  assert.equal(nextMastery(0, 1, 1), 0.12)
  assert.ok(nextMastery(0, 1, 5) > nextMastery(0, 1, 1))
  assert.equal(nextMastery(1, 1, 3), 1)
  assert.equal(nextMastery(0, 0, 3), 0)
  assert.ok(nextMastery(0.8, 0, 2) < 0.8)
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
  const q = toPublic({ id: 1, type: 'single', topicId: 2, content: { uz: { stem: 'Savol', options: ['a', 'b'], solution: 'secret' } } }, 'ru')
  assert.deepEqual(q, { id: 1, type: 'single', topicId: 2, stem: 'Savol', options: ['a', 'b'] })
})
