import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { QUESTION_TYPES, REPORT_REASONS } from '../shared/utils/bank'

const locales = ['uz', 'ru', 'en'].map(l => [l, JSON.parse(readFileSync(new URL(`../i18n/locales/${l}.json`, import.meta.url), 'utf8'))] as const)

test('every question type has a name and an instruction in every language', () => {
  for (const [l, d] of locales) {
    for (const ty of QUESTION_TYPES) {
      assert.ok(d.qv?.kind?.[ty], `${l}: qv.kind.${ty}`)
      assert.ok(d.qv?.ask?.[ty], `${l}: qv.ask.${ty}`)
    }
  }
})

test('every report reason has a label in every language', () => {
  for (const [l, d] of locales) {
    for (const r of REPORT_REASONS) assert.ok(d.fb?.reason?.[r], `${l}: fb.reason.${r}`)
  }
})
