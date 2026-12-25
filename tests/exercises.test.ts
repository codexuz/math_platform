import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answersOpen, arrange, DEFAULT_SETTINGS, exerciseGap, exerciseState, mayStart, pickQuestions, questionSkill, seeded, shortBy, starsOf } from '../shared/utils/exercises'
import { sameText } from '../shared/utils/math-check'
import { markAnswer } from '../shared/utils/bank'
import { frameUrl } from '../shared/utils/lessons'

const single = { type: 'single' as const, content: { uz: { stem: 's', options: ['bir', 'ikki', 'uch', 'to‘rt'] }, en: { stem: 's', options: ['one', 'two', 'three', 'four'] } }, answer: { kind: 'choice' as const, value: 'B' } }

test('mixed options take the key with them, the same way in every language and every time', () => {
  for (const seed of [1, 2, 77, 4096]) {
    const q = arrange(single, seed, true)
    assert.deepEqual(q, arrange(single, seed, true))
    const at = 'ABCD'.indexOf((q.answer as { value: string }).value)
    assert.equal(q.content.uz.options![at], 'ikki')
    assert.equal(q.content.en!.options![at], 'two')
    assert.deepEqual([...q.content.uz.options!].sort(), [...single.content.uz.options].sort())
  }
  assert.equal(arrange(single, 5, false), single, 'left alone when mixing is off')
  assert.ok([1, 2, 3, 4, 5].some(s => arrange(single, s, true).content.uz.options![1] !== 'ikki'))
})

test('things to put in order never come solved, and the right order still marks full', () => {
  const q = { type: 'order' as const, content: { uz: { stem: 's', items: ['1', '2', '3'] } }, answer: { kind: 'order' as const, value: ['A', 'B', 'C'] } }
  for (let seed = 0; seed < 60; seed++) {
    const shown = arrange(q, seed)
    assert.notDeepEqual(shown.content.uz.items, q.content.uz.items)
    const key = (shown.answer as { value: string[] }).value
    assert.deepEqual(key.map(l => shown.content.uz.items!['ABC'.indexOf(l)]), ['1', '2', '3'])
    assert.equal(markAnswer(shown.answer, key).correct, true)
  }
})

test('written words: small slips pass only when the teacher lets them', () => {
  assert.equal(sameText('Aple', 'apple', { typos: 1 }), true)
  assert.equal(sameText('Aple', 'apple', {}), false)
  assert.equal(sameText('cat', 'car', { typos: 2 }), false, 'a slip in a short word is another word')
  assert.equal(sameText(' APPLE. ', 'apple', {}), true)
  assert.equal(sameText('Apple', 'apple', { exact: true }), false)
})

test('an essay waits to be marked', () => {
  const m = markAnswer({ kind: 'essay', min: 5 }, 'Men yozni yaxshi ko‘raman')
  assert.equal(m.waiting, true)
  assert.equal(shortBy({ type: 'essay', words: { min: 5 } }, 'bir ikki uch'), 2)
  assert.equal(shortBy({ type: 'single' }, 'A'), 0)
})

test('where a learner stands with an exercise', () => {
  const x = { settings: { tries: 2 }, used: 0, open: false, waiting: false, passed: false }
  assert.equal(exerciseState(x), 'new')
  assert.equal(exerciseState({ ...x, open: true, used: 1 }), 'going')
  assert.equal(exerciseState({ ...x, used: 1 }), 'again')
  assert.equal(exerciseState({ ...x, used: 2 }), 'spent')
  assert.equal(exerciseState({ ...x, used: 2, passed: true }), 'passed')
  assert.equal(exerciseState({ ...x, used: 1, waiting: true }), 'waiting')
  assert.equal(mayStart({ tries: null }, 99), true)
  assert.equal(mayStart({ tries: 2 }, 2), false)
  assert.deepEqual([starsOf(100), starsOf(0)], [3, 1])
})

test('when the right answers show', () => {
  const due = new Date('2026-12-20T00:00:00Z')
  const [before, after] = [due.getTime() - 1, due.getTime() + 1]
  assert.equal(answersOpen({ answers: 'end' }, null), true)
  assert.equal(answersOpen({ answers: 'never' }, null), false)
  assert.equal(answersOpen({ answers: 'due' }, due, before), false)
  assert.equal(answersOpen({ answers: 'due' }, due, after), true)
  assert.equal(answersOpen({ answers: 'due' }, null), true)
})

test('a try asks some of the questions, in the teacher’s order unless mixed', () => {
  const ids = [1, 2, 3, 4, 5, 6]
  assert.deepEqual(pickQuestions(ids, { ...DEFAULT_SETTINGS }), ids)
  const some = pickQuestions(ids, { ...DEFAULT_SETTINGS, pick: 3 }, seeded(4))
  assert.equal(some.length, 3)
  assert.deepEqual(some, [...some].sort((a, b) => a - b))
  assert.equal(new Set(pickQuestions(ids, { ...DEFAULT_SETTINGS, shuffleQuestions: true }, seeded(9))).size, 6)
})

test('what an exercise lacks before learners see it', () => {
  const x = { form: 'quiz' as const, questions: 0, game: null, material: null }
  assert.match(exerciseGap(x)!, /question/)
  assert.equal(exerciseGap({ ...x, questions: 1 }), null)
  assert.match(exerciseGap({ ...x, form: 'reading', questions: 1 })!, /reading text/)
  assert.match(exerciseGap({ ...x, form: 'listening', questions: 1 })!, /recording/)
  assert.match(exerciseGap({ ...x, form: 'game' })!, /practice/)
})

test('links to other pages are framed in their own way, https only', () => {
  assert.equal(frameUrl('http://example.com'), null)
  assert.equal(frameUrl('javascript:alert(1)'), null)
  assert.equal(frameUrl('https://wordwall.net/resource/123/animals'), 'https://wordwall.net/embed/resource/123')
  assert.equal(frameUrl('https://www.geogebra.org/m/abc123'), 'https://www.geogebra.org/material/iframe/id/abc123')
  assert.equal(frameUrl('https://example.org/a?b=1'), 'https://example.org/a?b=1')
})

test('the skill of a question comes from its exercise, written work is writing', () => {
  assert.equal(questionSkill('reading', {}, 'single'), 'reading')
  assert.equal(questionSkill('listening', { skill: 'grammar' }, 'text'), 'listening')
  assert.equal(questionSkill('quiz', { skill: 'grammar' }, 'single'), 'grammar')
  assert.equal(questionSkill('quiz', {}, 'number'), 'general')
  assert.equal(questionSkill('reading', {}, 'essay'), 'writing')
})
