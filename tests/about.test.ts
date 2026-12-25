import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gradeOf, shortDate, ABOUT_STEPS, birthYears, dateOf, daysIn, isAnswered, isBirthDate, NO_ANSWERS, partsOf, wholeDate, withPart, withRegion, type About } from '../shared/utils/about'

const today = new Date('2026-12-25T00:00:00Z')

test('dates of birth', () => {
  assert.deepEqual([daysIn(2016, 2), daysIn(2015, 2), daysIn(null, 2), daysIn(2016, 4), daysIn(null, null)], [29, 28, 29, 30, 31])
  assert.equal(dateOf(2016, 3, 7), '2016-03-07')
  assert.deepEqual(partsOf('2016-03-07'), { year: 2016, month: 3, day: 7 })
  assert.deepEqual(partsOf(null), { year: null, month: null, day: null })
  assert.equal(birthYears(today)[0], 2022)
  for (const good of ['2016-02-29', '2018-12-31', '1990-01-01']) assert.ok(isBirthDate(good, today), good)
  for (const bad of ['2015-02-29', '2016-13-01', '2016-00-10', '2025-01-01', '1900-01-01', '7.3.2016', '', null]) assert.ok(!isBirthDate(bad, today), String(bad))
})

test('each question knows its answer', () => {
  assert.deepEqual(ABOUT_STEPS.filter(s => isAnswered(s, NO_ANSWERS)), [])
  const all: About = { gender: 'girl', birthDate: '2016-03-07', region: 'an', district: 'Asaka tumani', school: '12-maktab', grade: 4 }
  assert.deepEqual(ABOUT_STEPS.filter(s => !isAnswered(s, all)), [])
  assert.ok(!isAnswered('district', { ...all, region: 'bu' }), 'a district of another region')
  assert.ok(!isAnswered('school', { ...all, school: '  ' }))
  assert.equal(withRegion(all, 'bu').district, null)
  assert.equal(withRegion(all, 'an').district, 'Asaka tumani')
})

test('a typed grade', () => {
  assert.deepEqual(['3', ' 4 ', '5a', '10', '', 'x', '0'].map(gradeOf), [3, 4, 5, 10, null, null, null])
  assert.deepEqual([null, 1, 5, 11, 12, 2.5].map(grade => isAnswered('grade', { ...NO_ANSWERS, grade })), [false, true, true, true, false, false])
  assert.equal(shortDate('2016-03-07'), '07.03.2016')
  assert.equal(shortDate(null), null)
})

test('a date is put together part by part', () => {
  let d = partsOf(null)
  d = withPart(d, 'day', 31)
  assert.equal(wholeDate(d), null)
  d = withPart(d, 'month', 2)
  assert.equal(d.day, 29, 'February may have 29 days while the year is not known')
  d = withPart(d, 'year', 2015)
  assert.equal(wholeDate(d), '2015-02-28')
  assert.equal(wholeDate(withPart(d, 'month', null)), null, 'a part taken back leaves no date')
})
