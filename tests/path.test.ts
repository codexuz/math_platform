import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pathRows } from '../shared/look'
import { gradeFirst, nextStep, stepGap, stepIcon, stepStates, type PathLesson, type PathUnit, type StepContent, type StepState } from '../shared/utils/path'
import { joinLevels } from '../server/utils/old-course-file'
import { neighbour, placeIn } from '../app/utils/outline'

const unit = (...done: boolean[]) => done.map(d => ({ done: d }))

test('each step opens the next, and a finished unit opens the one after it', () => {
  assert.deepEqual(stepStates([unit(true, false, false), unit(false)], false), [['done', 'open', 'locked'], ['locked']])
  assert.deepEqual(stepStates([unit(true, true), unit(false, false)], false), [['done', 'done'], ['open', 'locked']])
})

test('a course that is not in sequence is open throughout', () => {
  assert.deepEqual(stepStates([unit(false, true), unit(false)], true), [['open', 'done'], ['open']])
})

test('the step to go on with comes after the last one begun, else it is the first open one', () => {
  const l = (id: number, state: StepState, percent = 0, premium = false) => ({ id, state, percent, premium })
  assert.equal(nextStep([l(1, 'done', 100), l(2, 'open'), l(3, 'locked')]), 2)
  // In a course that is open throughout, someone started in the middle.
  assert.equal(nextStep([l(1, 'open'), l(2, 'done', 100), l(3, 'open')]), 3)
  assert.equal(nextStep([l(1, 'open'), l(2, 'open', 40), l(3, 'open')]), 2)
  assert.equal(nextStep([l(1, 'open'), l(2, 'done', 100), l(3, 'open', 0, true)]), 1)
  assert.equal(nextStep([l(1, 'open'), l(2, 'open')]), 1)
  assert.equal(nextStep([l(1, 'done', 100)]), null)
})

test('courses for the learner’s grade come first, those for other grades last', () => {
  const courses = [1, null, 3, 3].map((grade, id) => ({ id, grade }))
  assert.deepEqual(gradeFirst(courses, 3).map(c => c.id), [2, 3, 1, 0])
  assert.deepEqual(gradeFirst(courses, 8).map(c => c.id), [1, 0, 2, 3])
  assert.deepEqual(gradeFirst(courses, null).map(c => c.id), [0, 1, 2, 3])
})

test('a file saved while courses had levels is read as one course', () => {
  const old = (...levels: object[]) => ({ version: 2, course: { subject: 'maths' }, levels }) as unknown
  const mock = { title: { uz: 'Sinov 1', ru: 'Тест 1' } }
  assert.deepEqual(joinLevels(old({ title: { uz: '3-sinf' }, grade: 3, units: [1, 2], mocks: [mock] })), { version: 2, course: { subject: 'maths', grade: 3 }, units: [1, 2], mocks: [mock] })
  assert.deepEqual(joinLevels(old({ title: { uz: '1-sinf', ru: '1 класс' }, grade: 1, units: [1], mocks: [mock] }, { title: { uz: '2-sinf' }, grade: 2, units: [2, 3], mocks: [mock] })), {
    version: 2, course: { subject: 'maths', grade: null, sequential: false }, units: [1, 2, 3],
    mocks: [{ title: { uz: 'Sinov 1 (1-sinf)', ru: 'Тест 1 (1 класс)' } }, { title: { uz: 'Sinov 1 (2-sinf)', ru: 'Тест 1 (2-sinf)' } }]
  })
  const now = { version: 3, units: [1] }
  assert.equal(joinLevels(now), now)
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
