import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courseReport, skillsReport, weakestSkill } from '../shared/utils/report'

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

test('skills: marks add up by learner, and each learner counts once', () => {
  const r = skillsReport([
    { userId: 1, skill: 'reading', questions: 2, earned: 1, possible: 2 },
    { userId: 1, skill: 'reading', questions: 2, earned: 2, possible: 2 },
    { userId: 1, skill: 'grammar', questions: 3, earned: 1, possible: 4 },
    { userId: 2, skill: 'reading', questions: 1, earned: 0, possible: 1 }
  ])
  assert.deepEqual(r.all, [{ skill: 'reading', percent: 38, learners: 2, questions: 5 }, { skill: 'grammar', percent: 25, learners: 1, questions: 3 }])
  assert.deepEqual(r.by[1], { reading: { percent: 75, questions: 4 }, grammar: { percent: 25, questions: 3 } })
  assert.deepEqual(weakestSkill(r.by[1]), { skill: 'grammar', percent: 25 })
  assert.equal(weakestSkill(r.by[2]), null)
  assert.equal(weakestSkill(undefined), null)
})
