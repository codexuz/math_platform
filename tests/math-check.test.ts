import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkAnswer, markParts, parseNumber, sameExpression } from '../shared/utils/math-check'

test('numbers are read the way students write them', () => {
  assert.equal(parseNumber('1,5'), 1.5)
  assert.equal(parseNumber('1.5'), 1.5)
  assert.equal(parseNumber('3/2'), 1.5)
  assert.equal(parseNumber('1 1/2'), 1.5)
  assert.equal(parseNumber('-2 3/4'), -2.75)
  assert.equal(parseNumber('−4'), -4)
  assert.equal(parseNumber('x = 4'), 4)
  assert.equal(parseNumber('.5'), 0.5)
  assert.equal(parseNumber('3^2'), 9)
  assert.ok(Math.abs(parseNumber('√2')! - Math.SQRT2) < 1e-12)
  assert.equal(parseNumber('1/0'), null)
  assert.equal(parseNumber('abc'), null)
  assert.equal(parseNumber(''), null)
})

test('a number answer accepts every equal form', () => {
  const key = { kind: 'number', value: '3/4' } as const
  assert.ok(checkAnswer(key, '0,75'))
  assert.ok(checkAnswer(key, '0.75'))
  assert.ok(checkAnswer(key, '6/8'))
  assert.ok(!checkAnswer(key, '0.7'))
  assert.ok(checkAnswer({ kind: 'number', value: '3.14', tolerance: 0.01 }, '3.141'))
})

test('expressions are equal when they agree everywhere', () => {
  assert.ok(sameExpression('2(x+1)', '2x+2'))
  assert.ok(sameExpression('(x+1)^2', 'x^2+2x+1'))
  assert.ok(sameExpression('x·x', 'x^2'))
  assert.ok(sameExpression('sqrt(4x^2)', '2*abs(x)'))
  assert.ok(sameExpression('(a+b)(a-b)', 'a^2-b^2'))
  assert.ok(!sameExpression('2x+1', '2x+2'))
  assert.ok(!sameExpression('y+1', 'x+1'))
  assert.ok(!sameExpression('x^2', 'x^3'))
})

test('nothing beyond arithmetic gets through', () => {
  assert.ok(!sameExpression('import({})', 'x'))
  assert.ok(!sameExpression('a=1', 'a'))
  assert.ok(!sameExpression('[1,2]', 'x'))
  assert.ok(!sameExpression('foo(x)', 'x'))
  assert.equal(parseNumber('evaluate("1")'), null)
  assert.equal(parseNumber('x'.repeat(300)), null)
})

test('choices, several choices, order and parts', () => {
  assert.ok(checkAnswer({ kind: 'choice', value: 'B' }, 'b'))
  assert.ok(checkAnswer({ kind: 'choices', value: ['A', 'C'] }, ['C', 'A']))
  assert.ok(!checkAnswer({ kind: 'choices', value: ['A', 'C'] }, ['A']))
  assert.ok(checkAnswer({ kind: 'order', value: ['1', '2', '3'] }, ['1', '2', '3']))
  const key = { kind: 'parts', value: { a: { kind: 'number', value: '5' }, b: { kind: 'expression', value: 'x+1' } } } as const
  assert.deepEqual(markParts(key, { a: '5', b: '1+x' }), { a: true, b: true })
  assert.deepEqual(markParts(key, { a: '4', b: '1+x' }), { a: false, b: true })
  assert.ok(!checkAnswer(key, { a: '4', b: '1+x' }))
  assert.ok(!checkAnswer({ kind: 'choice', value: 'A' }, null))
})

test('formulas render and the text around them is escaped', async () => {
  const { renderMathText } = await import('../shared/utils/math-text')
  const html = renderMathText('Solve <b>$2x+3=11$</b> and $$x^2$$ **now**')
  assert.ok(html.includes('&lt;b&gt;'))
  assert.ok(html.includes('class="katex"'))
  assert.ok(html.includes('katex-display'))
  assert.ok(html.includes('<strong>now</strong>'))
  assert.equal(renderMathText('Price $5'), 'Price $5')
})
