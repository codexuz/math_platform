import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emojiOf, shuffled, splitArticle, toGames, toGroups, toLecture, toMatch, toOutline, toQuestion, toSentences, toWords, uzMarks, type DraftQuestion } from '../server/utils/course-ai'

const three = (s: string) => ({ uz: s, ru: s, en: s })

test('a plan keeps what is usable and adds the review and the test', () => {
  const plan = toOutline({ units: [
    { emoji: '🐾 pets', title: three('Uy hayvonlari'), lessons: [{ title: three('It'), summary: three('Itlar') }, { title: { en: 'no Uzbek' } }, { title: 'Mushuk' }] },
    { title: three('Bo‘sh'), lessons: [] },
    'nonsense'
  ] }, { units: 5, lessons: 5, review: true, test: true })
  assert.equal(plan.length, 1)
  assert.equal(plan[0]!.emoji, '🐾')
  assert.deepEqual(plan[0]!.steps.map(s => [s.kind, s.title.uz]), [['lesson', 'It'], ['lesson', 'Mushuk'], ['review', 'Takrorlash'], ['test', 'Test']])
  assert.deepEqual(toOutline(null, { units: 1, lessons: 1, review: false, test: false }), [])
})

test('Uzbek marks and emoji are put right', () => {
  assert.equal(uzMarks('so\'z, o\'g\'il, ta\'lim'), 'so‘z, o‘g‘il, ta’lim')
  assert.equal(emojiOf('👨‍👩‍👧 family', '?'), '👨‍👩‍👧')
  assert.equal(emojiOf('🇬🇧', '?'), '🇬🇧')
  assert.equal(emojiOf('cat', '?'), '?')
})

test('words need a picture and a form in the course language', () => {
  const words = toWords([
    { en: 'Apple', de: 'der Apfel', article: 'der', zh: '苹果', pinyin: 'píngguǒ', uz: 'olma', ru: 'яблоко', emoji: '🍎', group: 'food' },
    { en: 'apple', uz: 'olma', ru: 'яблоко', de: 'Apfel', emoji: '🍏', group: 'food' },
    { en: 'please', uz: 'iltimos', ru: 'пожалуйста', de: 'bitte', emoji: '', group: 'other' },
    { en: 'pen', uz: 'ruchka', ru: 'ручка', de: '', emoji: '🖊️', group: 'school' }
  ], 'de')
  assert.deepEqual(words.map(w => [w.key, w.forms.de, w.notes.de?.article, w.category]), [['apple', 'Apfel', 'der', 'food']])
})

test('sentences need a space and a meaning; games need their numbers', () => {
  const s = toSentences([{ text: 'I like cats', ...three('Mushuklar') }, { text: 'Hello', ...three('Salom') }, { text: 'No meaning here' }])
  assert.equal(s?.type === 'sentences' && s.items.length, 1)
  assert.equal(toSentences([]), null)
  assert.deepEqual(toGames([{ skill: 'add', max: 5000 }, { skill: 'multiply', tables: [2, 3, 40, 2] }]).map(g => g.type === 'maths' && [g.max, g.tables]), [[1000, undefined], [undefined, [2, 3]]])
  assert.deepEqual(toGames([{ skill: 'fractions' }, { skill: 'poetry', max: 10 }]), [])
})

test('a question that is broken in one language keeps the others', () => {
  const q = toQuestion({ type: 'single', stem: three('Nechta olma bor?'), options: { uz: ['1', '2', '3', '4'], ru: ['1', '2'], en: ['1', '2', '3', '4'] }, answer: 'C', solution: three('Sanaymiz.'), difficulty: 1 }) as DraftQuestion
  assert.equal(typeof q, 'object')
  assert.deepEqual(q.answer, { kind: 'choice', value: 'C' })
  assert.ok(q.content.en && !q.content.ru)
  assert.equal(typeof toQuestion({ type: 'number', stem: three('Nechta?...'), answer: 'ko‘p' }), 'string')
})

test('shuffled options keep the right one right in every language', () => {
  const q = toQuestion({ type: 'single', stem: three('Qaysi biri hayvon?'), options: { uz: ['stol', 'it', 'kitob', 'ruchka'], ru: ['стол', 'собака', 'книга', 'ручка'], en: ['table', 'dog', 'book', 'pen'] }, answer: 'B' }) as DraftQuestion
  let n = 0
  const s = shuffled(q, () => [0.9, 0.5, 0.1, 0.3][n++]!)
  const at = 'ABCD'.indexOf(s.answer.value as string)
  assert.equal(s.content.uz.options![at], 'it')
  assert.equal(s.content.ru!.options![at], 'собака')
  assert.notDeepEqual(s.content.uz.options, q.content.uz.options)
  const numbers = toQuestion({ type: 'single', stem: three('2 + 2 nechchi?'), options: ['3', '4', '5', '6'], answer: 'B' }) as DraftQuestion
  assert.deepEqual(shuffled(numbers, Math.random), numbers)
})

test('a lecture turns headings into bold and needs some Uzbek text', () => {
  assert.equal(toLecture({ uz: '# Salom\n\n\n\nBu dars salomlashish haqida.' })?.uz, '**Salom**\n\nBu dars salomlashish haqida.')
  assert.equal(toLecture({ en: 'Only English text in this one.' }), null)
})

test('pairs and groups of a reply keep what can be played', () => {
  const pair = (a: string, b: string) => ({ left: three(a), right: three(b) })
  const match = toMatch([pair('Toshkent', 'O‘zbekiston'), pair('Parij', 'Fransiya'), pair('Parij', 'Italiya'), { left: three('Rim') }, pair('사과', '🍎'), { left: { uz: 'olma', ru: 'яблоко', en: 'apple' }, right: { uz: '사과', ru: 'Яблоко', en: 'apple' } }])
  assert.ok(match?.type === 'match')
  assert.deepEqual(match.items.map(p => p.left.uz), ['Toshkent', 'Parij'])
  assert.equal(toMatch([pair('a', 'b')]), null)
  const groups = toGroups([{ name: three('Tirik'), items: [three('It'), three('Daraxt'), three('Gul')] }, { name: three('Jonsiz'), items: [three('Tosh'), three('Suv'), three('It')] }])
  assert.ok(groups?.type === 'groups')
  assert.deepEqual(groups.groups.map(g => g.items.map(t => t.uz)), [['Daraxt', 'Gul'], ['Tosh', 'Suv']])
  assert.equal(toGroups([{ name: three('Tirik'), items: [three('It'), three('Daraxt')] }]), null)
})

test('an article is parted from its noun', () => {
  assert.deepEqual(splitArticle('der Apfel', 'de'), { form: 'Apfel', article: 'der' })
  assert.deepEqual(splitArticle('l\'arbre', 'fr'), { form: 'arbre', article: 'l’' })
  assert.deepEqual(splitArticle('derweil', 'de').article, undefined)
})
