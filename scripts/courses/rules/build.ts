/**
 * Writes the grammar-first English courses (A2, B1, B1+) in /courses, ready for Admin → Courses → Import:
 *   npx tsx scripts/courses/rules/build.ts
 * A unit is words, a rule, words, a rule, a text to read, a review and a test; a part ends with a mock test.
 */
import { writeFileSync } from 'node:fs'
import { makers, means, SETTINGS, single, take, type Make } from '../english/build'
import { DICTIONARY, word } from '../english/plan'
import { l, perLang, rng, same, toFile, type L, type Lang, type Question } from '../kit'
import { A2 } from './a2'
import { B1 } from './b1'
import { B1_PLUS } from './b1-plus'
import type { Course, Rule, RuleWord, Unit } from './plan'

const T = {
  words: l('So‘zlar o‘yini', 'Игра со словами', 'Word game'),
  wordQuiz: l('So‘zlarni tekshiring', 'Проверьте слова', 'Check the words'),
  groups: l('Guruhlarga ajrating', 'Разложите по группам', 'Sort into groups'),
  rule: l('Qoidani mashq qiling', 'Потренируйте правило', 'Practise the rule'),
  mistakes: l('Xatoni toping', 'Найдите ошибку', 'Find the mistake'),
  sentences: l('Gap tuzing', 'Составьте предложения', 'Build sentences'),
  reading: l('O‘qish', 'Чтение', 'Reading'),
  review: l('Takrorlash', 'Повторение', 'Review'),
  test: l('Bo‘lim testi', 'Тест по разделу', 'Unit test')
}
const SAY = {
  picture: l('Eslab qoling', 'Как запомнить', 'How to remember'),
  steps: l('Qoida', 'Правило', 'The rule'),
  examples: l('Misollar', 'Примеры', 'Examples'),
  mistakes: l('Ko‘p uchraydigan xatolar', 'Частые ошибки', 'Common mistakes'),
  wrong: l('Noto‘g‘ri', 'Неверно', 'Wrong'),
  right: l('To‘g‘ri', 'Верно', 'Right'),
  before: l('O‘qishdan oldin ikkala qoidani eslang', 'Перед чтением вспомните оба правила', 'Before you read, remember both rules')
}
const NONE = l('', '', '')
const GAMES = ['choose', 'pairs', 'listen', 'gap', 'write']
const text = (f: (lang: Lang) => string) => ({ kind: 'text', body: perLang(f) })

/** The rule as a lecture: the picture in the mind, the steps, examples, and what goes wrong. */
const lecture = (x: Rule) => [
  text(lg => `**${SAY.picture[lg]}**\n${x.picture[lg]}`),
  text(lg => `**${SAY.steps[lg]}**\n${x.steps.map((s, i) => `${i + 1}. ${s[lg]}`).join('\n')}`),
  text(lg => `**${SAY.examples[lg]}**\n${x.examples.map(([en, uz, ru]) => `**${en}** — ${means(uz, ru)[lg]}`).join('\n')}`),
  text(lg => `**${SAY.mistakes[lg]}**\n${x.mistakes.map(m => `${SAY.wrong[lg]}: ${m.wrong}\n${SAY.right[lg]}: **${m.right}**\n${m.why[lg]}`).join('\n\n')}`)
]
/** Whole right sentences of a rule. */
const rightOnes = (x: Rule) => [...new Set([...x.examples.map(e => e[0]), ...x.mistakes.map(m => m.right), ...x.gaps.map(g => g.text.replace('____', g.right)), ...x.order.map(o => o[0])])]
const findMistake = (x: Rule, i: number): Make => (r) => {
  const m = x.mistakes[i]!
  const others = r.shuffle(rightOnes(x).filter(s => s !== m.right)).slice(0, 3)
  return single(r, l('Qaysi gapda xato bor?', 'В каком предложении есть ошибка?', 'Which sentence has a mistake?'), m.wrong, others, { cols: 1, solution: perLang(lg => `${SAY.right[lg]}: **${m.right}** ${m.why[lg]}`) })
}
const fixMistake = (x: Rule, i: number): Make => (r) => {
  const m = x.mistakes[i]!
  return single(r, l(`Bu gap to‘g‘rimi? **${m.wrong}**`, `Верно ли это предложение? **${m.wrong}**`, `Is this sentence right? **${m.wrong}**`), perLang(lg => `${{ uz: 'Yo‘q, to‘g‘risi', ru: 'Нет, правильно', en: 'No, it should be' }[lg]}: ${m.right}`), [l('Ha, hammasi to‘g‘ri', 'Да, всё верно', 'Yes, it is right')], { cols: 1, solution: perLang(lg => `**${m.right}** — ${m.why[lg]}`) })
}

export function build(course: Course) {
  const r = rng(course.seed)
  const used = new Set<string>()
  const step = { premium: false, testMinutes: 15, minutes: null, summary: NONE }
  const quiz = (title: L, qs: Question[]) => ({ form: 'quiz', title, instructions: NONE, game: null, material: null, settings: SETTINGS, questions: qs.map(toFile) })
  const play = (title: L, game: object) => ({ form: 'game', title, instructions: NONE, game, material: null, settings: { ...SETTINGS, pass: 0 }, questions: [] })
  const lesson = (title: L, blocks: object[], exercises: object[]) => ({ ...step, kind: 'lesson', title, blocks, exercises })
  const makersOf = (u: Unit, x: Rule) => makers({ ...u, grammar: { title: x.title, rule: NONE, groups: [], gaps: x.gaps, kept: x.kept, order: x.order }, talk: { title: '', phrases: [], qa: [] } })

  const parts = Array.from({ length: Math.ceil(course.units.length / course.perPart) }, (_, depth) => {
    const own = course.units.slice(depth * course.perPart, (depth + 1) * course.perPart)
    const mock: Question[][] = []
    const units = own.map((u) => {
      const m = makersOf(u, u.rules[0]!)
      m.own.forEach(k => used.add(k))
      const met: string[] = []
      const words = u.words.map((w) => {
        met.push(...w.keys)
        const from = [...met]
        const use = (k: string, i: number): Make => q => (i % 2 ? m.inSentence(k, from) : m.spell(k))(q) ?? m.inSentence(k, from)(q) ?? m.wordFor(k, from)(q)
        const seen = new Set<string>()
        return lesson(w.title, [{ kind: 'words', words: w.keys }], [
          play(T.words, { type: 'words', words: w.keys, games: GAMES }),
          quiz(T.wordQuiz, [
            ...take(r, r.shuffle(w.keys).map((k, i) => (i % 2 ? m.meaning(k, from) : m.wordFor(k, from))), w.keys.length, seen),
            ...take(r, r.shuffle(w.keys).map(use), w.keys.length, seen)
          ])
        ])
      })
      const rules = u.rules.map((x) => {
        const mine = makersOf(u, x)
        const whole = [...x.order, ...x.gaps.map(g => [g.text.replace('____', g.right), g.uz, g.ru] as const)].filter(([s], i, all) => /^[^.?!]+[.?!]$/.test(s) && s.split(' ').length <= 8 && s.split(' ').length > 2 && all.findIndex(o => o[0] === s) === i)
        return lesson(same(x.title), lecture(x), [
          ...(x.groups.length ? [play(T.groups, { type: 'groups', groups: x.groups.map(g => ({ name: g.name, items: g.items.map(same) })) })] : []),
          quiz(T.rule, [...x.gaps.map(mine.gap), ...x.order.map((_, i) => mine.order(i))].map(make => make(r)!)),
          quiz(T.mistakes, x.mistakes.flatMap((_, i) => [fixMistake(x, i), findMistake(x, i)]).map(make => make(r)!)),
          play(T.sentences, { type: 'sentences', items: whole.map(([s, uz, ru]) => ({ text: s, meaning: means(uz, ru) })) })
        ])
      })
      const s = u.story
      const passage = s.sentences.map((x, i) => (s.breaks.includes(i) ? `\n\n${x}` : i ? ` ${x}` : x)).join('')
      const reading = lesson(same(s.title), [text(lg => `**${SAY.before[lg]}**\n\n${u.rules.map(x => `**${x.title}**\n${x.picture[lg]}`).join('\n\n')}`)], [{
        form: 'reading', title: T.reading, instructions: l('Matnni o‘qing va savollarga javob bering.', 'Прочитайте текст и ответьте на вопросы.', 'Read the text and answer the questions.'), game: null,
        material: { title: same(s.title), passage: same(passage) }, settings: SETTINGS, questions: m.reading(r).map(toFile)
      }])

      const kept = u.rules.flatMap(x => x.kept.map(m.gap))
      const mistakes = u.rules.map(x => findMistake(x, r.int(0, x.mistakes.length - 1)))
      const orders = r.shuffle(u.rules.flatMap(x => x.order.map((_, i) => makersOf(u, x).order(i))))
      const a = r.shuffle(m.own)
      const seen = new Set<string>()
      const test = [
        ...take(r, a.map(k => m.meaning(k)), 2, seen), ...take(r, a.slice(2).map(k => m.wordFor(k)), 1, seen), ...take(r, a.slice(4).concat(a).map(k => m.inSentence(k)), 2, seen),
        ...take(r, kept, kept.length, seen), ...take(r, mistakes, 2, seen), ...take(r, orders, 1, seen)
      ]
      const b = r.shuffle(m.own)
      const seenMock = new Set<string>()
      mock.push([
        ...take(r, b.map(k => m.meaning(k)), 1, seenMock), ...take(r, b.slice(2).map(k => m.inSentence(k)), 1, seenMock),
        ...u.rules.flatMap(x => take(r, r.shuffle([...x.kept, ...x.gaps]).map(m.gap), 1, seenMock)),
        ...take(r, u.rules.map(x => findMistake(x, r.int(0, x.mistakes.length - 1))), 1, seenMock), ...take(r, orders.slice(1), 1, seenMock)
      ])
      return {
        title: u.title, image: word(u.picture).image, emoji: '', chestCoins: 20, steps: [words[0]!, rules[0]!, words[1]!, rules[1]!, reading,
          { ...step, kind: 'review', title: T.review, blocks: [], exercises: [] },
          { ...step, kind: 'test', title: T.test, blocks: [], exercises: [], testQuestions: test.map(toFile) }]
      }
    })
    // Words first, then the rules, whole sentences last.
    const questions = mock[0]!.flatMap((_, k) => mock.map(qs => qs[k]!))
    const [from, to] = [depth * course.perPart + 1, depth * course.perPart + own.length]
    const n = questions.length
    return { units, mock: { title: l(`${depth + 1}-sinov: ${from}–${to}-bo‘limlar`, `Тест ${depth + 1}: разделы ${from}–${to}`, `Test ${depth + 1}: units ${from}–${to}`), summary: l(`${n} ta savol, 35 daqiqa`, `Вопросов: ${n}, минут: 35`, `${n} questions, 35 minutes`), minutes: 35, premium: false, questions: questions.map(toFile) } }
  })
  return {
    app: 'mathmee-course', version: 3,
    course: { subject: 'en', /* The flag of its language. */ emoji: null, title: course.title, description: course.description, grade: null, premium: false, sequential: true },
    words: [...used].map(k => DICTIONARY.get(k) as unknown as RuleWord),
    units: parts.flatMap(p => p.units),
    mocks: parts.map(p => p.mock)
  }
}
export const COURSES = [A2, B1, B1_PLUS]

if (process.argv[1]?.endsWith('rules/build.ts')) {
  for (const course of COURSES) {
    const data = build(course)
    const json = JSON.stringify(data)
    writeFileSync(`courses/${course.file}.json`, `${json}\n`)
    const steps = data.units.flatMap(u => u.steps)
    console.log(course.file, { units: data.units.length, lessons: steps.filter(s => s.kind === 'lesson').length, words: data.words.length, questions: json.split('"difficulty":').length - 1 }, `${Math.round(json.length / 1024)} KB`)
  }
}
