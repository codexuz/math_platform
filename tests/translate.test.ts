import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { QuestionContent } from '../shared/utils/bank'
import { fillGaps, fillQuestion, gaps, portions, readTranslations, toAsk, canTranslate } from '../server/utils/translate'

const said = new Map([['Salom', 'Привет'], ['Qancha?', 'Сколько?'], ['olma', 'яблоко'], ['nok', 'груша']])

test('gaps are found however deep they are, and only empty ones are filled', () => {
  const row = { title: { uz: 'Salom', en: 'Hi' }, summary: null, game: { type: 'groups', groups: [{ name: { uz: 'olma', ru: 'Моё яблоко' }, items: [{ uz: 'nok' }] }] } }
  assert.deepEqual(gaps(row, 'ru'), ['Salom', 'nok'])
  const next = fillGaps(row, 'ru', said)
  assert.deepEqual(next, { title: { uz: 'Salom', en: 'Hi', ru: 'Привет' }, summary: null, game: { type: 'groups', groups: [{ name: { uz: 'olma', ru: 'Моё яблоко' }, items: [{ uz: 'nok', ru: 'груша' }] }] } })
  assert.equal(fillGaps(next, 'ru', said), next)
  assert.deepEqual(fillGaps({ t: { uz: 'Yangi' } }, 'ru', said), { t: { uz: 'Yangi' } })
})

test('a question is translated whole or not at all; numbers and formulas need no asking', () => {
  const content: QuestionContent = { uz: { stem: 'Qancha?', options: ['olma', 'nok', '12'], figure: '/img/a.webp' } }
  const q = { type: 'single' as const, content, answer: { kind: 'choice' as const, value: 'A' } }
  assert.deepEqual(gaps(content, 'ru'), ['Qancha?', 'olma', 'nok', '12'])
  assert.deepEqual(toAsk(['12', '$x + 5$', '{{1}} + 2', 'olma', 'olma']), ['olma'])
  assert.deepEqual(fillQuestion(q, 'ru', said).ru, { stem: 'Сколько?', options: ['яблоко', 'груша', '12'], figure: '/img/a.webp' })
  assert.equal(fillQuestion(q, 'ru', new Map([['Qancha?', 'Сколько?']])), content)
})

test('a question whose answer is an Uzbek word stays, except where the word is the language learnt', () => {
  assert.equal(canTranslate('text', { kind: 'text', value: 'olma' }, false), false)
  assert.equal(canTranslate('text', { kind: 'text', value: 'apple' }, true), true)
  assert.equal(canTranslate('blanks', { kind: 'parts', value: { 1: { kind: 'number', value: '5' } } }, false), true)
  assert.equal(canTranslate('single', { kind: 'choice', value: 'A' }, false), true)
})

test('a reply that lost a blank or a formula is not used', () => {
  const texts = ['Bu {{1}} ta', '$2+2$ nechta?', 'Salom']
  const got = readTranslations(texts, { texts: [{ n: 1, text: 'Это 1 шт.' }, { n: 2, text: 'Сколько будет $2+2$?' }, { n: 3, text: 'Привет' }, { n: 9, text: 'x' }] })
  assert.deepEqual([...got], [['$2+2$ nechta?', 'Сколько будет $2+2$?'], ['Salom', 'Привет']])
  assert.equal(readTranslations(texts, null).size, 0)
})

test('texts go in portions, a long one alone', () => {
  assert.deepEqual(portions(['a', 'b', 'c'], 2).map(p => p.length), [2, 1])
  assert.deepEqual(portions(['x'.repeat(6000), 'b']).map(p => p.length), [1, 1])
})
