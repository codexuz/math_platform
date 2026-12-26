import assert from 'node:assert/strict'
import { test } from 'node:test'
import { triesPath } from '../shared/utils/attempts'
import { mockGap, mockQuestionProblem, mockState } from '../shared/utils/mocks'
import { placeOf, tryPlace } from '../app/utils/tries'

// Nuxt imports it by itself on the site.
Object.assign(globalThis, { triesPath })

test('where a learner stands in a mock test', () => {
  assert.equal(mockState(false, null), 'new')
  assert.equal(mockState(true, null), 'going')
  assert.equal(mockState(true, 80), 'going')
  assert.equal(mockState(false, 0), 'done')
})

test('what a mock test needs, and what it cannot ask', () => {
  assert.ok(mockGap(0))
  assert.equal(mockGap(1), null)
  assert.ok(mockQuestionProblem('essay'))
  assert.equal(mockQuestionProblem('single'), null)
})

test('tries at mock tests have addresses of their own', () => {
  assert.deepEqual([tryPlace(true).api, tryPlace(true).run(5), tryPlace(true).result(5)], ['/api/mock-attempts', '/app/mocks/run/5', '/app/mocks/result/5'])
  assert.deepEqual([tryPlace(false).api, tryPlace(false).run(5), tryPlace(false).result(5)], ['/api/attempts', '/app/test/5', '/app/results/5'])
  assert.equal(placeOf('/app/mocks/result/5').api, '/api/mock-attempts')
  assert.equal(placeOf('/app/results/5').api, '/api/attempts')
})
