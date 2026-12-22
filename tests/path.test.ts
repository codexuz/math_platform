import assert from 'node:assert/strict'
import { test } from 'node:test'
import { levelIcon, levelStates } from '../shared/utils/path'

const unit = (grade: number, ...done: boolean[]) => ({ grade, levels: done.map(d => ({ done: d })) })

test('each level opens the next, and a finished unit opens the one after it', () => {
  assert.deepEqual(levelStates([unit(1, true, false, false), unit(2, false)], 1), [['done', 'open', 'locked'], ['locked']])
  assert.deepEqual(levelStates([unit(1, true, true), unit(5, false, false)], 1), [['done', 'done'], ['open', 'locked']])
})

test('an older learner may start at their own grade', () => {
  assert.deepEqual(levelStates([unit(1, false), unit(3, false, false), unit(4, false)], 3), [['open'], ['open', 'locked'], ['locked']])
  assert.deepEqual(levelStates([unit(1, false), unit(3, false)], null), [['open'], ['locked']])
})

test('exam courses are open throughout', () => {
  assert.deepEqual(levelStates([unit(9, false, true), unit(9, false)], null, true), [['open', 'done'], ['open']])
})

test('icons', () => {
  assert.equal(levelIcon('topic', null), 'topic')
  assert.equal(levelIcon('game', { type: 'mix' }), 'mix')
  assert.equal(levelIcon('game', { type: 'maths', skill: 'add', games: ['balance'] }), 'balance')
})
