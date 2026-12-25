import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { PRIVACY } from '../app/content/privacy'
import { QUESTION_TYPES } from '../shared/utils/bank'
import { REPORT_REASONS } from '../shared/utils/given'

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

const keys = (v: unknown, at = ''): string[] => (v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => keys(x, `${at}.${k}`)) : [at])

test('the learning game has the same texts, with the same blanks, in every language', () => {
  const read = (l: string) => JSON.parse(readFileSync(new URL(`../i18n/locales/game.${l}.json`, import.meta.url), 'utf8'))
  const blanks = (d: unknown, key: string) => {
    const v = key.slice(1).split('.').reduce<unknown>((x, k) => (x as Record<string, unknown>)[k], d)
    return (String(v).match(/\{\w+\}/g) ?? []).sort().join()
  }
  const uz = read('uz')
  for (const l of ['ru', 'en']) {
    const d = read(l)
    assert.deepEqual(keys(d).sort(), keys(uz).sort(), l)
    for (const k of keys(uz)) assert.equal(blanks(d, k), blanks(uz, k), `${l}${k}`)
  }
})

test('the privacy policy says the same things in every language', () => {
  const shape = (l: 'uz' | 'ru' | 'en') => PRIVACY[l].sections.map(s => [s.id, !!s.text, s.items?.length ?? 0])
  assert.deepEqual(shape('ru'), shape('uz'))
  assert.deepEqual(shape('en'), shape('uz'))
})

test('every text that a page of the website or the app asks for by name exists', () => {
  const root = new URL('..', import.meta.url).pathname
  const site = locales.find(([l]) => l === 'uz')![1]
  const { g } = JSON.parse(readFileSync(new URL('../i18n/locales/game.uz.json', import.meta.url), 'utf8'))
  const has = (d: unknown, key: string) => key.split('.').reduce<unknown>((v, k) => (v as Record<string, unknown> | undefined)?.[k], d) !== undefined
  const missing = (glob: string, found: (key: string) => boolean) => globSync(glob, { cwd: root }).flatMap(f =>
    [...readFileSync(`${root}/${f}`, 'utf8').matchAll(/\bt\('([\w.]+)'/g)].map(m => m[1]!).filter(k => !found(k)).map(k => `${f}: ${k}`))
  assert.deepEqual(missing('app/**/*.{vue,ts}', k => has({ ...site, g }, k)), [])
  assert.deepEqual(missing('mobile/src/**/*.{ts,tsx}', k => has(g, k) || has(site, k)), [])
})
