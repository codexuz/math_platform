import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { EXAM_PAGES, EXAM_PREP, GRADES, MAX_GRADE, shownGrade } from '../shared/utils/audience'
import { tutorSystem } from '../server/utils/ai-prompts'

test('learners choose grades 1 to 5', () => {
  assert.deepEqual(GRADES, [1, 2, 3, 4, 5])
  assert.equal(shownGrade(3), 3)
  assert.equal(shownGrade(8), MAX_GRADE)
  assert.equal(shownGrade(null), 1)
})

test('exam preparation pages are told apart from the ones every course uses', () => {
  for (const p of ['/app/exam', '/app/topics', '/app/topics/3', '/app/lessons/a/1', '/app/contests', '/app/mistakes', '/app/analytics', '/app/settings']) assert.ok(EXAM_PAGES.test(p), p)
  for (const p of ['/app', '/app/practice', '/app/practice/4', '/app/lesson/4', '/app/play/4', '/app/test/4', '/app/results/4', '/app/profile', '/app/parents', '/admin/topics', '/app/exams']) assert.ok(!EXAM_PAGES.test(p), p)
})

test('while exam preparation is off, neither the landing texts nor the tutor mention it', { skip: EXAM_PREP }, () => {
  const exam = /imtihon|maktablari|экзам|президент|exam|presidential|prezident/i
  for (const lang of ['uz', 'ru', 'en']) {
    const d = JSON.parse(readFileSync(new URL(`../i18n/locales/${lang}.json`, import.meta.url), 'utf8'))
    const { schools, schoolsD, ...facts } = d.facts
    const { mistakes, mistakesD, ...feat } = d.feat
    assert.ok(schools && schoolsD && mistakes && mistakesD)
    for (const [k, v] of Object.entries({ hero: d.hero, facts, feat, how: d.how, faq: d.faq, seo: d.seo, foot: d.foot })) assert.doesNotMatch(JSON.stringify(v), exam, `${lang}.${k}`)
  }
  assert.doesNotMatch(JSON.stringify(tutorSystem('en', '')), /entrance exams|Presidential/)
})
