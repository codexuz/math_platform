import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blanksOf, choiceKey, describeAnswer, markAnswer, toPublic } from '../shared/utils/bank'
import { sameText } from '../shared/utils/math-check'

test('text answers ignore case, spacing and apostrophe styles', () => {
  assert.ok(sameText('  XIV ', 'xiv'))
  assert.ok(sameText('o‘g‘il', 'o\'g\'il'))
  assert.ok(sameText('ice  cream', 'ice cream'))
  assert.ok(!sameText('', ''))
  assert.ok(!sameText('XV', 'XIV'))
})

test('several choices: all and only the right ones', () => {
  const key = { kind: 'choices' as const, value: ['A', 'C', 'E'] }
  assert.equal(markAnswer(key, ['E', 'A', 'C']).correct, true)
  assert.equal(markAnswer(key, ['A', 'C']).correct, false)
  assert.equal(markAnswer(key, ['A', 'C', 'E', 'B']).correct, false)
  assert.deepEqual(choiceKey(key), ['A', 'C', 'E'])
})

test('blanks are marked box by box, with text and number answers', () => {
  const key = { kind: 'parts' as const, value: { 1: { kind: 'text' as const, value: 'XIV' }, 2: { kind: 'number' as const, value: '12' } } }
  const both = markAnswer(key, { 1: 'xiv', 2: '12' })
  assert.equal(both.correct, true)
  const half = markAnswer(key, { 1: 'XV', 2: '12' })
  assert.equal(half.correct, false)
  assert.equal(half.share, 0.5)
  assert.deepEqual(half.parts, { 1: false, 2: true })
  assert.deepEqual(blanksOf('{{1}} + {{2}} = 26'), ['1', '2'])
  assert.match(describeAnswer(key, 'blanks', { stem: '{{1}} {{2}}' }), /\(1\) XIV/)
})

test('a blanks question shows its boxes and keys, never the answers', () => {
  const pub = toPublic({ id: 1, type: 'blanks', points: 1, content: { uz: { stem: 'XIV = {{1}}', keys: ['I', 'V', 'X'] } } }, 'ru')
  assert.deepEqual(pub.blanks, ['1'])
  assert.deepEqual(pub.keys, ['I', 'V', 'X'])
  assert.ok(!('answer' in pub))
})
