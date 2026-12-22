import assert from 'node:assert/strict'
import { test } from 'node:test'
import { currentLevel, stepGap, stepIcon, stepStates, type StepContent } from '../shared/utils/path'
import { neighbour, placeIn } from '../app/utils/outline'

const unit = (...done: boolean[]) => done.map(d => ({ done: d }))

test('each step opens the next, and a finished unit opens the one after it', () => {
  assert.deepEqual(stepStates([unit(true, false, false), unit(false)], false), [['done', 'open', 'locked'], ['locked']])
  assert.deepEqual(stepStates([unit(true, true), unit(false, false)], false), [['done', 'done'], ['open', 'locked']])
})

test('a course that is not in sequence is open throughout', () => {
  assert.deepEqual(stepStates([unit(false, true), unit(false)], true), [['open', 'done'], ['open']])
})

test('the level shown: the chosen one, else the learner’s grade, else the first unfinished', () => {
  const levels = [{ id: 1, grade: 1, lessons: 2, done: 2 }, { id: 2, grade: 3, lessons: 2, done: 1 }, { id: 3, grade: 4, lessons: 2, done: 0 }]
  assert.equal(currentLevel(levels, 3, 1)?.id, 3)
  assert.equal(currentLevel(levels, null, 3)?.id, 2)
  assert.equal(currentLevel(levels, 99, null)?.id, 2)
})

test('icons', () => {
  assert.equal(stepIcon('lesson', null), 'topic')
  assert.equal(stepIcon('review', null), 'mix')
  assert.equal(stepIcon('test', null), 'test')
  assert.equal(stepIcon('lesson', { form: 'game', game: { type: 'maths', skill: 'add', games: ['balance'] } }), 'balance')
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
