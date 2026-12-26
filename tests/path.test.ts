import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pathRows } from '../shared/look'
import { currentSection, nextStep, stepGap, stepIcon, stepStates, type PathLesson, type PathUnit, type StepContent, type StepState } from '../shared/utils/path'
import { neighbour, placeIn } from '../app/utils/outline'

const unit = (...done: boolean[]) => done.map(d => ({ done: d }))

test('each step opens the next, and a finished unit opens the one after it', () => {
  assert.deepEqual(stepStates([unit(true, false, false), unit(false)], false), [['done', 'open', 'locked'], ['locked']])
  assert.deepEqual(stepStates([unit(true, true), unit(false, false)], false), [['done', 'done'], ['open', 'locked']])
})

test('a course that is not in sequence is open throughout', () => {
  assert.deepEqual(stepStates([unit(false, true), unit(false)], true), [['open', 'done'], ['open']])
})

test('where a learner is in a course: the last part they began, else their grade, else the start', () => {
  const parts = (...begun: boolean[]) => [1, 3, 4].map((grade, i) => ({ grade, begun: !!begun[i] }))
  assert.equal(currentSection(parts(), 3), 1)
  assert.equal(currentSection(parts(), 2), 0)
  assert.equal(currentSection(parts(), 11), 2)
  assert.equal(currentSection(parts(), null), 0)
  assert.equal(currentSection(parts(true, true), 1), 1)
  assert.equal(currentSection([{ grade: null, begun: false }, { grade: null, begun: false }], 4), 0)
})

test('the step to go on with is in the part the learner is in, then after it, then anywhere', () => {
  const l = (id: number, state: StepState, premium = false) => ({ id, state, premium })
  const path = [[l(1, 'open'), l(2, 'locked')], [l(3, 'done'), l(4, 'open')], [l(5, 'open', true)]]
  assert.equal(nextStep(path, 0), 1)
  assert.equal(nextStep(path, 1), 4)
  assert.equal(nextStep(path, 2), 1)
  assert.equal(nextStep([[l(1, 'done')]], 0), null)
})

test('units are numbered through the course, and only one step is the next', () => {
  const step = (id: number) => ({ id } as PathLesson)
  const unit = (id: number, ...steps: number[]) => ({ id, lessons: steps.map(step) } as PathUnit)
  assert.deepEqual(pathRows([unit(1, 1, 2), unit(2, 3), unit(3, 4, 5)], 5).map(r => [r.order, r.first, r.next]), [[1, 0, -1], [2, 2, -1], [3, 3, 1]])
  assert.ok(pathRows([unit(1, 1)], null).every(r => r.next === -1))
})

test('icons', () => {
  assert.equal(stepIcon('lesson', null), 'topic')
  assert.equal(stepIcon('review', null), 'mix')
  assert.equal(stepIcon('test', null), 'test')
  assert.equal(stepIcon('lesson', { form: 'game', game: { type: 'maths', skill: 'add', games: ['choose'] } }), 'add')
  assert.equal(stepIcon('lesson', { form: 'listening', game: null }), 'listening')
})

test('a step says what it needs before it can be published', () => {
  const step = (kind: StepContent['kind'], more: Partial<StepContent> = {}): StepContent => ({ kind, videos: 0, notes: 0, exercises: 0, tests: 0, ...more })
  assert.match(stepGap(step('lesson'), [])!, /lecture or finish an exercise/)
  assert.equal(stepGap(step('lesson', { notes: 1 }), []), null)
  assert.match(stepGap(step('test'), [])!, /question/)
  assert.equal(stepGap(step('test', { tests: 1 }), []), null)
  assert.ok(stepGap(step('review'), [step('lesson', { videos: 1 })]))
  assert.equal(stepGap(step('review'), [step('lesson', { exercises: 1 })]), null)
})

test('rows of the outline move before another one or to the end', () => {
  const rows = [1, 2, 3].map(id => ({ id, unitId: 1 }))
  assert.deepEqual(placeIn(rows, 3, 1, {}).map(r => r.id), [3, 1, 2])
  assert.deepEqual(placeIn(rows, 1, null, { unitId: 2 }), [{ id: 2, unitId: 1 }, { id: 3, unitId: 1 }, { id: 1, unitId: 2 }])
  assert.deepEqual(placeIn(rows, 9, 1, {}), rows)
  // One place up or down, as the row's menu does.
  assert.deepEqual(placeIn(rows, 1, neighbour(rows, 1, 1)!, {}).map(r => r.id), [2, 1, 3])
  assert.deepEqual(placeIn(rows, 2, neighbour(rows, 2, 1)!, {}).map(r => r.id), [1, 3, 2])
  assert.deepEqual(placeIn(rows, 3, neighbour(rows, 3, -1)!, {}).map(r => r.id), [1, 3, 2])
  assert.equal(neighbour(rows, 1, -1), undefined)
  assert.equal(neighbour(rows, 3, 1), undefined)
})
