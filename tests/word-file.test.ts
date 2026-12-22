import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Word } from '../shared/utils/rounds'
import { matchLesson, rowsOfFile, wordCsv, wordJson, wordLines, wordTable, type FileRow } from '../shared/utils/word-file'
import { planWords } from '../server/utils/word-plan'

const lessons = [
  { id: 11, unit: 1, lesson: 1, titles: ['Salom', 'Hello'], keys: ['cat'] },
  { id: 12, unit: 1, lesson: 2, titles: ['Ovqat', 'Food'], keys: [] },
  { id: 21, unit: 2, lesson: 1, titles: ['Takror', 'Again'], keys: [] },
  { id: 22, unit: 2, lesson: 2, titles: ['Takror', 'Again'], keys: [] }
]
const word = (key: string, forms: Word['forms'], more: Partial<Word> = {}): Word => ({ key, category: 'other', emoji: '🙂', forms, notes: {}, ...more })
const pool = [
  word('cat', { uz: 'mushuk', ru: 'кошка', en: 'cat' }),
  word('bank', { uz: 'bank', ru: 'банк', en: 'bank' }),
  word('bread', { uz: 'non', ru: 'хлеб', en: 'bread', de: 'Brot' }, { notes: { de: { article: 'das' } } })
]
const plan = (rows: Partial<FileRow>[], lang: 'en' | 'de' = 'en', fallback: number | null = null) => planWords(rows.map((r, i) => ({ at: `Row ${i + 1}`, lesson: '', word: '', ...r })), { lang, lessons, pool: structuredClone(pool), fallback })

test('a lesson is known by its number and title, by either alone, but not when two could be meant', () => {
  assert.equal(matchLesson('1.2 Ovqat', lessons), 12)
  assert.equal(matchLesson('1.2', lessons), 12)
  assert.equal(matchLesson('food', lessons), 12)
  assert.equal(matchLesson('2.1 Takror', lessons), 21)
  assert.equal(matchLesson('Takror', lessons), null)
  // It was moved since: the title still says which.
  assert.equal(matchLesson('2.1 Ovqat', lessons), 12)
  assert.equal(matchLesson('9.9 Nimadir', lessons), null)
})

test('text, a table and JSON are read, each word with its lesson', () => {
  const text = rowsOfFile('words.txt', '# 1.2 Food\nbread - non | Bread is good.\nmilk = sut\n\n# 1.1\ncat: mushuk', 'en')
  assert.deepEqual(text.map(r => [r.lesson, r.word, r.uz, r.example]), [['1.2 Food', 'bread', 'non', 'Bread is good.'], ['1.2 Food', 'milk', 'sut', undefined], ['1.1', 'cat', 'mushuk', undefined]])
  const csv = rowsOfFile('words.csv', 'Dars,So‘z,O‘zbekcha,Ruscha\n1.1,cat,mushuk,кошка\n1.2,cat,mushuk,кошка', 'en')
  assert.deepEqual(csv.map(r => [r.at, r.lesson, r.word, r.uz, r.ru]), [['Row 2', '1.1', 'cat', 'mushuk', 'кошка'], ['Row 3', '1.2', 'cat', 'mushuk', 'кошка']])
  assert.deepEqual(rowsOfFile('w.json', '[{"word":"cat","uz":"mushuk","lesson":"1.1"}]', 'en').map(r => [r.lesson, r.word]), [['1.1', 'cat']])
  assert.throws(() => rowsOfFile('w.json', '{oops', 'en'))
})

test('what is saved is read back the same in every format', () => {
  const out = [{ id: 12, label: '1.2 Ovqat', words: [{ word: 'Brot', article: 'das', uz: 'non', ru: 'хлеб', en: 'bread', example: 'Das Brot, bitte: "frisch"!', group: 'food', emoji: '🍞' }] }, { id: 11, label: '1.1 Salom', words: [] }]
  for (const [name, text] of [['a.csv', wordCsv(wordTable(out, 'de'))], ['a.json', wordJson('Nemis tili', out)]] as const) {
    const [row, ...rest] = rowsOfFile(name, text, 'de')
    assert.equal(rest.length, 0)
    const { at, ...kept } = row!
    assert.ok(at)
    assert.deepEqual(kept, { ...out[0]!.words[0], lesson: '1.2 Ovqat' }, name)
  }
  const [line] = rowsOfFile('a.txt', wordLines(out, 'de'), 'de')
  assert.deepEqual([line!.lesson, line!.word, line!.uz], ['1.2 Ovqat', 'das Brot', 'non'])
})

test('words are laid against the course: new, brought up to date, unchanged', () => {
  const { plan: p, writes } = plan([
    { lesson: '1.1', word: 'cat', uz: 'mushuk' },
    { lesson: '1.2', word: 'cat' },
    { lesson: '1.2', word: 'milk', uz: 'sut', ru: 'молоко' },
    { lesson: '1.1', word: 'milk', uz: 'sut' }
  ])
  assert.deepEqual([p.add, p.update, p.same, p.problems], [3, 0, 1, []])
  assert.deepEqual(writes.fresh.map(w => [w.key, w.forms.ru]), [['milk', 'молоко']])
  assert.deepEqual([...writes.into], [[11, ['milk']], [12, ['cat', 'milk']]])

  const again = plan([{ lesson: '1.1', word: 'cat', uz: 'mushukcha', example: 'A black cat.' }])
  assert.deepEqual([again.plan.update, again.plan.add], [1, 0])
  assert.deepEqual([again.writes.changed[0]!.forms.uz, again.writes.changed[0]!.forms.ru, again.writes.changed[0]!.example], ['mushukcha', 'кошка', { en: 'A black cat.' }])
})

test('another meaning is another word, and a word of the list gets its form in the language', () => {
  const { writes } = plan([{ lesson: '1.2', word: 'bank', uz: 'qirg‘oq', ru: 'берег' }])
  assert.deepEqual(writes.fresh.map(w => w.key), ['bank-2'])
  const de = plan([{ lesson: '1.2', word: 'die Katze', uz: 'mushuk', en: 'cat' }, { lesson: '1.2', word: 'das Brot' }], 'de')
  assert.deepEqual(de.writes.fresh, [])
  assert.deepEqual(de.writes.changed.map(w => [w.key, w.forms.de, w.notes.de?.article]), [['cat', 'Katze', 'die']])
  assert.deepEqual(de.writes.into.get(12), ['cat', 'bread'])
})

test('what cannot be taken is said, and the chosen lesson takes words without one', () => {
  const rows = [{ word: 'dog', uz: 'it' }, { lesson: 'Nimadir', word: 'cat' }, { lesson: '1.2', uz: 'olma' }, { word: 'bread' }]
  const p = plan(rows).plan
  assert.deepEqual(p.unmatched, ['Nimadir'])
  assert.deepEqual(p.problems.map(x => x.text), ['It names no lesson.', 'The course has no lesson “Nimadir”.', 'No English word.', 'It names no lesson.'])
  const q = plan(rows, 'en', 12).plan
  assert.deepEqual([q.add, q.lacking, q.problems.map(x => x.text)], [2, [0], ['No English word.', 'No Russian translation.']])
})
