import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courseReport, stepCell, type ReportStep } from '../shared/utils/report'

const none = { games: null, problems: null, test: null, read: false }
const steps: ReportStep[] = [{ id: 1, kind: 'lesson', games: true, problems: true }, { id: 2, kind: 'lesson', games: false, problems: false }, { id: 3, kind: 'test', games: false, problems: false }]

test('a step is finished when every part of it is', () => {
  assert.deepEqual(stepCell(steps[0]!, { ...none, games: 0.8 }), { done: false, percent: 80 })
  assert.deepEqual(stepCell(steps[0]!, { ...none, games: 1, problems: 0.5 }), { done: true, percent: 75 })
  assert.deepEqual(stepCell(steps[1]!, { ...none, read: true }), { done: true, percent: null })
  assert.deepEqual(stepCell(steps[2]!, { ...none, read: true }), { done: false, percent: null })
  assert.deepEqual(stepCell(steps[2]!, { ...none, test: 0 }), { done: true, percent: 0 })
})

test('the report counts learners, steps and the course as a whole', () => {
  const r = courseReport(steps, [
    { ...none, userId: 7, stepId: 1, games: 1, problems: 1, at: 10 },
    { ...none, userId: 7, stepId: 2, read: true, at: 20 },
    { ...none, userId: 8, stepId: 1, games: 0.5, at: 30 },
    { ...none, userId: 8, stepId: 99, test: 1, at: 40 }
  ])
  assert.deepEqual(r.rows.map(x => [x.userId, x.done, x.percent]), [[8, 0, 50], [7, 2, 100]])
  assert.deepEqual(r.steps[1], { started: 2, done: 1, percent: 75 })
  assert.deepEqual(r.steps[3], { started: 0, done: 0, percent: null })
  assert.equal(r.completion, 33)
  assert.equal(r.percent, 75)
  assert.deepEqual(courseReport([], []), { rows: [], steps: {}, completion: 0, percent: null })
})
