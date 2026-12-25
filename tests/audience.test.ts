import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { GRADES, MAX_GRADE } from '../shared/utils/audience'
import { tutorSystem } from '../server/utils/ai-prompts'

test('learners may be in any grade of a school', () => {
  assert.deepEqual([GRADES[0], GRADES.at(-1), GRADES.length], [1, MAX_GRADE, 11])
})

test('neither the landing texts nor the tutor mention exam preparation', () => {
  const exam = /imtihon|maktablari|экзам|президент|exam|presidential|prezident/i
  for (const lang of ['uz', 'ru', 'en']) {
    const d = JSON.parse(readFileSync(new URL(`../i18n/locales/${lang}.json`, import.meta.url), 'utf8'))
    for (const [k, v] of Object.entries({ hero: d.hero, facts: d.facts, feat: d.feat, how: d.how, faq: d.faq, seo: d.seo, foot: d.foot })) assert.doesNotMatch(JSON.stringify(v), exam, `${lang}.${k}`)
  }
  assert.doesNotMatch(JSON.stringify(tutorSystem('en', '')), /entrance exams|Presidential/)
})
