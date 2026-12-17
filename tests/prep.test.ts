import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TemplateSection } from '../shared/utils/bank'
import { blanksOf, choiceKey, describeAnswer, groupSections, markAnswer, questionProblem, toPublic } from '../shared/utils/bank'
import { sameText } from '../shared/utils/math-check'
import { examOfTemplate, prepExam } from '../shared/utils/exams'
import { rng } from '../scripts/generators'
import { toContent, type PrepQ } from '../scripts/prep/common'
import { MATHS } from '../scripts/prep/maths'
import { thinkingQuestions } from '../scripts/prep/thinking'
import { PASSAGES, languageItems, passageQuestions } from '../scripts/prep/english'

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
  const pub = toPublic({ id: 1, type: 'blanks', topicId: 1, content: { uz: { stem: 'XIV = {{1}}', keys: ['I', 'V', 'X'] } } }, 'ru')
  assert.deepEqual(pub.blanks, ['1'])
  assert.deepEqual(pub.keys, ['I', 'V', 'X'])
  assert.ok(!('answer' in pub))
})

test('sections with the same subject merge for the runner', () => {
  const s: TemplateSection[] = [
    { from: 1, to: 16, type: 'single', points: 1, label: { uz: 'Tanqidiy fikrlash' } },
    { from: 17, to: 38, type: 'single', points: 1, label: { uz: 'Matematika' } },
    { from: 39, to: 40, type: 'multi', points: 1, label: { uz: 'Matematika' } },
    { from: 41, to: 80, type: 'single', points: 1, label: { uz: 'Ingliz tili' } }
  ]
  assert.deepEqual(groupSections(s, 'uz').map(x => [x.label, x.from, x.to, x.count]), [
    ['Tanqidiy fikrlash', 1, 16, 16], ['Matematika', 17, 40, 24], ['Ingliz tili', 41, 80, 40]
  ])
})

test('old exam keys land on the Presidential schools', () => {
  assert.equal(prepExam('ms'), 'pm')
  assert.equal(prepExam('mu'), 'mu')
  assert.equal(examOfTemplate('pm-main'), 'pm')
  assert.equal(examOfTemplate('ax'), 'ax')
  assert.equal(examOfTemplate('ms'), null)
})

/** Every generated question passes the bank's checks and its own key marks it right. */
function check(q: PrepQ, where: string) {
  const content = toContent(q)
  assert.equal(questionProblem(q.type, content, q.answer), null, `${where}: ${questionProblem(q.type, content, q.answer)}`)
  if (q.type === 'single' || q.type === 'multi') {
    const opts = content.uz.options!
    assert.equal(new Set(opts).size, opts.length, `${where}: options repeat`)
    const key = choiceKey(q.answer)
    assert.ok(markAnswer(q.answer, key as string | string[]).correct, `${where}: own key is wrong`)
  }
  if (q.type === 'blanks') {
    const want = q.answer.kind === 'parts' ? Object.fromEntries(Object.entries(q.answer.value).map(([k, v]) => [k, 'value' in v ? String(v.value) : ''])) : {}
    assert.ok(markAnswer(q.answer, want).correct, `${where}: own blanks are wrong`)
    assert.deepEqual(blanksOf(content.uz.stem).sort(), Object.keys(want).sort(), `${where}: boxes and key differ`)
  }
}

test('every maths generator makes valid questions in three languages', () => {
  const r = rng(11)
  for (const g of MATHS) for (let i = 0; i < 60; i++) check(g.make(r), `${g.key} #${i}`)
})

test('critical thinking and English items are valid', () => {
  const r = rng(12)
  const thinking = thinkingQuestions(r)
  assert.equal(thinking.length, 48)
  thinking.forEach((q, i) => check(q, `thinking #${i}`))
  for (let i = 0; i < PASSAGES.length; i++) passageQuestions(r, i).forEach((q, j) => check(q, `passage ${i}.${j}`))
  const lang = languageItems(r, 60)
  assert.equal(lang.length, 60)
  lang.forEach((q, i) => check(q, `english #${i}`))
})
