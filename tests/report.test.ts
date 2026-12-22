import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courseReport } from '../shared/utils/report'

test('the report counts learners, steps and the course as a whole', () => {
  const r = courseReport([1, 2, 3], [
    { userId: 7, stepId: 1, done: true, percent: 100, at: 10 },
    { userId: 7, stepId: 2, done: true, percent: null, at: 20 },
    { userId: 8, stepId: 1, done: false, percent: 50, at: 30 },
    { userId: 8, stepId: 99, done: true, percent: 100, at: 40 }
  ])
  assert.deepEqual(r.rows.map(x => [x.userId, x.done, x.percent]), [[8, 0, 50], [7, 2, 100]])
  assert.deepEqual(r.steps[1], { started: 2, done: 1, percent: 75 })
  assert.deepEqual(r.steps[3], { started: 0, done: 0, percent: null })
  assert.equal(r.completion, 33)
  assert.equal(r.percent, 75)
  assert.deepEqual(courseReport([], []), { rows: [], steps: {}, completion: 0, percent: null })
})
