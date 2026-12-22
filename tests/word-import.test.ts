import assert from 'node:assert/strict'
import { test } from 'node:test'
import { guessColumns, toCells, toRows } from '../shared/utils/word-import'

const read = (text: string, lang = 'en') => toRows(toCells(text), lang)

test('lists as teachers type them', () => {
  assert.deepEqual(read('cat\n2. umbrella - soyabon\n• the lighthouse\nCat\n\nT-shirt').map(r => [r.word, r.uz]), [['cat', undefined], ['umbrella', 'soyabon'], ['lighthouse', undefined], ['T-shirt', undefined]])
  assert.deepEqual(read('apple = olma\nice cream = muzqaymoq'), [{ word: 'apple', uz: 'olma' }, { word: 'ice cream', uz: 'muzqaymoq' }])
  assert.deepEqual(read('苹果\n面包', 'zh'), [{ word: '苹果' }, { word: '面包' }])
  assert.deepEqual(read(' \n '), [])
})

test('columns with headings, in any order and language', () => {
  assert.deepEqual(read('№\tRasm\tInglizcha\tO‘zbekcha\tRuscha\n1\t🍎\tapple\tolma\tяблоко\n2\t🥛\tmilk\tsut\tмолоко'), [{ word: 'apple', emoji: '🍎', uz: 'olma', ru: 'яблоко' }, { word: 'milk', emoji: '🥛', uz: 'sut', ru: 'молоко' }])
  assert.deepEqual(read('German,Article,Uzbek\nApfel,der,olma\n', 'de'), [{ word: 'Apfel', article: 'der', uz: 'olma' }])
  assert.deepEqual(read('Русский;Uzbek;English\nмолоко;sut;milk', 'ru'), [{ word: 'молоко', uz: 'sut', en: 'milk' }])
  assert.deepEqual(read('№\tDeutsch\tArtikel\tO‘zbekcha\n1\tSchere\tdie\tqaychi\n2\tKreide\t\t', 'de'), [{ word: 'Schere', article: 'die', uz: 'qaychi' }, { word: 'Kreide' }])
  assert.deepEqual(read('N\tSo‘zlar ro‘yxati\tRuscha\n1\t사과\tяблоко', 'ko'), [{ word: '사과', ru: 'яблоко' }])
  assert.deepEqual(read('nemischa,uzbek\nHund,it', 'de'), [{ word: 'Hund', uz: 'it' }])
  assert.deepEqual(read('word\ntree\nsun').map(r => r.word), ['tree', 'sun'])
})

test('columns without headings are known by what is in them', () => {
  assert.deepEqual(guessColumns(toCells('der\tApfel\tolma\tяблоко\tapple\ndas\tBrot\tnon\tхлеб\tbread'), 'de').columns, ['article', 'word', 'uz', 'ru', 'en'])
  assert.deepEqual(guessColumns(toCells('苹果\tpíngguǒ\tolma\n面包\tmiànbāo\tnon'), 'zh').columns, ['word', 'reading', 'uz'])
  assert.deepEqual(guessColumns(toCells('1\tapple\tяблоко\tfood\n2\tmilk\tмолоко\tfood'), 'en').columns, [null, 'word', 'ru', 'group'])
  assert.deepEqual(guessColumns(toCells('яблоко\tolma\nхлеб\tnon'), 'ru').columns, ['word', 'uz'])
})

test('quoted cells keep their commas and quotes', () => {
  assert.deepEqual(read('apple,"olma, qizil"\nbread,"non ""issiq"""'), [{ word: 'apple', uz: 'olma, qizil' }, { word: 'bread', uz: 'non "issiq"' }])
})
