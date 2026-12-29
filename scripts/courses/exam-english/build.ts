/**
 * Writes the English course for the Presidential school exam in /courses, ready for Admin → Courses → Import:
 *   npx tsx scripts/courses/exam-english/build.ts
 * Its kinds of tasks follow the agency's public sample; every sentence, text and question is our own.
 */
import { writeFileSync } from 'node:fs'
import { choice, l, LET, perLang, rng, same, toFile, type L, type Question, type Rng } from '../kit'
import { mocks, RULES, units, type Item, type Text } from './plan'

export const FILE = 'prezident-maktabi-ingliz-tili'
const SETTINGS = { tries: null, pass: 60, minutes: null, pick: null, shuffleQuestions: false, shuffleOptions: false, partial: true, answers: 'each', marking: 'teacher' }
const T = {
  game: l('O‘yin', 'Игра', 'Game'),
  practice: l('Mashqlar', 'Упражнения', 'Exercises'),
  how: l('Har bir javobdan keyin izohni ko‘rasiz.', 'После каждого ответа вы увидите объяснение.', 'You will see why after every answer.'),
  reading: l('O‘qish', 'Чтение', 'Reading'),
  readHow: l('Matnni o‘qing va savollarga javob bering.', 'Прочитайте текст и ответьте на вопросы.', 'Read the text and answer the questions.'),
  test: l('Bo‘lim testi', 'Тест по разделу', 'Unit test')
}
const NONE = l('', '', '')

/** The text with its gaps; the gap that is asked about can stand out. */
const gaps = (passage: string) => passage.replace(/ ?\((\d)\) ?/g, ' **($1) ____** ').replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1').trim()
/** The one sentence a gap is in, its other gaps shown as dots. */
export function gapSentence(passage: string, n: number) {
  const sentence = passage.split(/(?<=[.!?]”?)\s+|\n+/).find(s => s.includes(`(${n})`))!
  return sentence.replace(`(${n})`, '____').replace(/\(\d\)/g, '…').replace(/ ([.,!?])/g, '$1').trim()
}

function question(r: Rng, i: Item): Question {
  const rule = RULES.get(i.rule)
  const why = (shown: string): L => perLang(lg => `${shown}${rule ? `\n\n${rule[lg]}` : ''}`)
  const sentence = (s: string) => s.replace(/ ([.,!?])/g, '$1')
  const base = { difficulty: i.kind === 'q' || i.kind === 'm' ? 3 : i.kind === 'g' || i.kind === 'n' ? 2 : 1 }
  if (i.kind === '~') {
    const parts = i.right.split(' ')
    return { ...base, type: 'order', stem: perLang(lg => `${{ uz: 'So‘zlardan gap tuzing', ru: 'Составьте предложение', en: 'Put the words in order' }[lg]}: ${i.meaning![lg]}`), items: parts.map(same), answer: { kind: 'order', value: LET.slice(0, parts.length) }, solution: same(`**${i.right}**`) }
  }
  if (i.kind === 't') return { ...base, type: 'true_false', stem: l(`To‘g‘ri yoki noto‘g‘ri? **${i.ask}**`, `Верно или неверно? **${i.ask}**`, `True or false? **${i.ask}**`), answer: { kind: 'choice', value: i.right as 'T' | 'F' }, solution: why(`**“${i.quote}”**`) }
  const single = (stem: L, solution: L, cols: 1 | 2 = 1): Question => {
    // People stay in the order of their texts.
    const names = i.kind === 'm' ? i.text!.names : null
    return { ...base, type: 'single', stem, cols, solution, ...(names ? { options: names, answer: { kind: 'choice', value: LET[names.indexOf(i.right)]! } } : choice(r, i.right, i.wrong, i.wrong.length + 1)) }
  }
  if (i.kind === '?') return single(same(sentence(i.ask)), why(`**${sentence(i.ask).replace('____', i.right)}**`))
  if (i.kind === '%') return single(l('Qaysi gap to‘g‘ri?', 'Какое предложение верное?', 'Which sentence is right?'), why(`**${i.right}**`))
  if (i.kind === '@') return single(same(i.ask), why(`${i.ask} **${i.right}**`))
  if (i.kind === 'n') return single(same(`**${i.text!.passage}**\n\n${i.ask}`), why(`${i.right}\n\n**“${i.quote}”**`))
  if (i.kind === 'g') {
    const s = gapSentence(i.text!.passage, i.gap!)
    return single(same(`**(${i.gap})** ${s}`), why(`**${s.replace('____', i.right)}**`))
  }
  return single(same(i.ask), why(`${i.right}\n\n**“${i.quote}”**`))
}

/** A text whose title is asked about stands without one. */
const titleOf = (t: Text, items: Item[]) => (items.some(i => i.text === t && i.rule === 'gist') ? '' : t.title)

/** A question of a test, with the text it is about: the site and the app show it once above its questions. */
function tested(r: Rng, i: Item, all: Item[]) {
  const q = toFile(question(r, i))
  if (!i.text || i.kind === 'n') return q
  const { stem, ...rest } = q.content.uz as { stem: string }
  const title = titleOf(i.text, all)
  return { ...q, content: { ...q.content, uz: { stem, passage: gaps(i.text.passage), ...(title ? { passageTitle: title } : {}), ...rest } } }
}

export function build() {
  const r = rng(20261)
  const step = { premium: false, testMinutes: 15, minutes: null, summary: NONE }
  return {
    app: 'mathmee-course', version: 3,
    course: {
      subject: 'en', emoji: null, grade: null, premium: false, sequential: false,
      title: l('Prezident maktabiga tayyorlov: ingliz tili', 'Подготовка в Президентскую школу: английский язык', 'Presidential school prep: English'),
      description: l(
        '5-sinfga kirish imtihonining ingliz tili qismi uchun: grammatika (1–10-bo‘limlar), matn bilan ishlash (11–13-bo‘limlar) va sinov imtihonlari. Topshiriq turlari rasmiy namunaga mos, savollar o‘zimizniki.',
        'К английской части экзамена в 5 класс: грамматика (разделы 1–10), чтение (разделы 11–13) и пробные экзамены. Виды заданий — как в официальном образце, вопросы составлены нами.',
        'For the English part of the entrance exam to grade 5: grammar (units 1–10), reading (units 11–13) and mock exams. The kinds of tasks follow the official sample; the questions are our own.'
      )
    },
    words: [],
    units: units.map((u) => {
      const lessons = u.lessons.map((x) => {
        const alone = x.items.filter(i => !i.text || i.kind === 'n')
        const texts = [...new Set(x.items.filter(i => i.text && i.kind !== 'n').map(i => i.text!))]
        return {
          ...step, kind: 'lesson', title: x.title, blocks: [{ kind: 'text', body: x.lecture }],
          exercises: [
            ...(x.groups.length ? [{ form: 'game', title: T.game, instructions: NONE, game: { type: 'groups', groups: x.groups.map(g => ({ name: same(g.name), items: g.items.map(same) })) }, material: null, settings: { ...SETTINGS, pass: 0 }, questions: [] }] : []),
            ...(alone.length ? [{ form: 'quiz', title: T.practice, instructions: T.how, game: null, material: null, settings: SETTINGS, questions: alone.map(i => toFile(question(r, i))) }] : []),
            ...texts.map((t: Text) => ({ form: 'reading', title: titleOf(t, x.items) ? same(t.title) : T.reading, instructions: T.readHow, game: null, material: { title: same(titleOf(t, x.items)), passage: same(gaps(t.passage)) }, settings: SETTINGS, questions: x.items.filter(i => i.text === t).map(i => toFile(question(r, i))) }))
          ]
        }
      })
      return { title: u.title, image: `/img/words/${u.picture}.webp`, emoji: '', chestCoins: 20, steps: [...lessons, { ...step, kind: 'test', title: T.test, blocks: [], exercises: [], testQuestions: u.test.map(i => tested(r, i, u.test)) }] }
    }),
    mocks: mocks.map((m) => {
      const n = m.items.length
      const grammar = m.items.findIndex(i => i.kind === 'n')
      return {
        title: m.title, minutes: m.minutes, premium: false,
        summary: l(`${n} ta savol: grammatika ${grammar} ta, o‘qish ${n - grammar} ta.`, `Вопросов: ${n}. Грамматика — ${grammar}, чтение — ${n - grammar}.`, `${n} questions: ${grammar} on grammar, ${n - grammar} on reading.`),
        questions: m.items.map(i => tested(r, i, m.items))
      }
    })
  }
}

if (process.argv[1]?.endsWith('exam-english/build.ts')) {
  const data = build()
  const text = JSON.stringify(data)
  writeFileSync(`courses/${FILE}.json`, `${text}\n`)
  console.log({ units: data.units.length, lessons: units.flatMap(u => u.lessons).length, questions: text.split('"difficulty":').length - 1, mocks: data.mocks.map(m => m.questions.length) }, `${Math.round(text.length / 1024)} KB`)
}
