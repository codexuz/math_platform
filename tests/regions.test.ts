import assert from 'node:assert/strict'
import { test } from 'node:test'
import { REGIONS, isDistrictOf, regionByCode } from '../shared/utils/regions'

test('Uzbekistan has 14 regions, each with its districts and a name in three languages', () => {
  assert.equal(REGIONS.length, 14)
  assert.equal(new Set(REGIONS.map(r => r.code)).size, 14)
  for (const r of REGIONS) {
    assert.ok(r.name.uz && r.name.ru && r.name.en, r.code)
    assert.ok(r.districts.length >= 7, `${r.code} has districts`)
    assert.equal(new Set(r.districts).size, r.districts.length, `${r.code} has no repeats`)
    for (const d of r.districts) assert.match(d, / (tumani|shahri)$/, d)
  }
})

test('Tashkent city has its 12 districts, Yangihayot included', () => {
  const tk = regionByCode('tk')!
  assert.equal(tk.districts.length, 12)
  assert.ok(tk.districts.includes('Yangihayot tumani'))
})

test('a district belongs only to its own region', () => {
  assert.ok(isDistrictOf('sa', 'Urgut tumani'))
  assert.ok(!isDistrictOf('tk', 'Urgut tumani'))
  assert.ok(!isDistrictOf('zz', 'Urgut tumani'))
  assert.ok(!isDistrictOf('sa', null))
})
