/**
 * Writes the English courses after Kids 1 in /courses, ready for Admin → Courses → Import:
 *   npx tsx scripts/courses/english/build.ts
 * A unit is two word lessons, grammar, a talk, a text to read, a review and a test; a part ends with a mock test.
 */
import { writeFileSync } from 'node:fs'
import { choice, l, LANGS, LET, optText, perLang, rng, same, toFile, type L, type Opt, type Question, type Rng } from '../kit'
import type { KidsWord } from '../kids/words'
import { BEGINNER } from './beginner'
import { KIDS_2 } from './kids-2'
import { KIDS_3 } from './kids-3'
import { KIDS_4 } from './kids-4'
import { VAGUE, word, type Course, type Gap, type Unit } from './plan'

export const SETTINGS = { tries: null, pass: 60, minutes: null, pick: null, shuffleQuestions: false, shuffleOptions: false, partial: true, answers: 'each', marking: 'teacher' }
const T = {
  words: l('So‘zlar o‘yini', 'Игра со словами', 'Word game'),
  wordQuiz: l('So‘zlarni tekshiring', 'Проверьте слова', 'Check the words'),
  answers: l('Savol va javob', 'Вопрос и ответ', 'Questions and answers'),
  replies: l('Mos javobni tanlang', 'Выберите подходящий ответ', 'Choose the answer'),
  groups: l('Guruhlarga ajrating', 'Разложите по группам', 'Sort into groups'),
  grammar: l('Grammatika mashqi', 'Упражнение по грамматике', 'Grammar practice'),
  sentences: l('Gap tuzing', 'Составьте предложения', 'Build sentences'),
  reading: l('O‘qish', 'Чтение', 'Reading'),
  review: l('Takrorlash', 'Повторение', 'Review'),
  test: l('Bo‘lim testi', 'Тест по разделу', 'Unit test')
}
const NONE = l('', '', '')
const form = (k: string) => word(k).forms.en
/** The meaning in the learner's language; in Uzbek for one who uses the site in English. */
const mean = (k: string): L => ({ ...word(k).forms, en: word(k).forms.uz })
export const means = (uz: string, ru: string): L => ({ uz, ru, en: uz })
export const withMean = (text: string, m: L): L => perLang(lg => `**${text}** — ${m[lg]}`)
const picture = (k: string) => `![](${word(k).image})`

export type Make = (r: Rng) => Question | null
const base = { difficulty: 1 }
export const single = (r: Rng, stem: L, right: Opt, wrong: Opt[], rest: Partial<Question> & { solution: L }): Question =>
  ({ ...base, type: 'single', stem, ...choice(r, right, wrong, wrong.length + 1), ...rest })

/** The question makers of a unit. Wrong answers come from the words of the same unit, where it is known which pictures look alike. */
export function makers(u: Unit) {
  const own = u.words.flatMap(w => w.keys)
  const clash = (a: string, b: string) => u.clashes.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
  const differ = (a: string, b: string) => form(a) !== form(b) && LANGS.every(lg => mean(a)[lg] !== mean(b)[lg])
  /** Three others from the words met so far in the unit. */
  const three = (r: Rng, target: string, from: string[], ok: (k: string) => boolean): string[] | null => {
    const out: string[] = []
    for (const k of r.shuffle(from)) if (out.length < 3 && k !== target && ok(k) && [target, ...out].every(o => differ(o, k))) out.push(k)
    return out.length === 3 ? out : null
  }
  const seen = (target: string) => (k: string) => !VAGUE.has(k) && !clash(k, target)
  const findPicture = (target: string, from = own): Make => (r) => {
    const wrong = !VAGUE.has(target) ? three(r, target, from, seen(target)) : null
    return wrong && single(r, l(`Rasmini toping: **${form(target)}**`, `Найдите картинку: **${form(target)}**`, `Find the picture: **${form(target)}**`), picture(target), wrong.map(picture), { cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const nameIt = (target: string, from = own): Make => (r) => {
    const wrong = !VAGUE.has(target) ? three(r, target, from, seen(target)) : null
    return wrong && single(r, l('Rasmga mos so‘zni tanlang.', 'Выберите слово к картинке.', 'Choose the word for the picture.'), form(target), wrong.map(form), { figure: word(target).image, cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const meaning = (target: string, from = own): Make => (r) => {
    const wrong = three(r, target, from, () => true)
    return wrong && single(r, l(`**${form(target)}** nimani bildiradi?`, `Что значит **${form(target)}**?`, `What does **${form(target)}** mean?`), mean(target), wrong.map(mean), { cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const wordFor = (target: string, from = own): Make => (r) => {
    const wrong = three(r, target, from, () => true)
    const m = mean(target)
    return wrong && single(r, l(`Inglizchasini tanlang: **${m.uz}**`, `Выберите по-английски: **${m.ru}**`, `Choose the English word: **${m.en}**`), form(target), wrong.map(form), { cols: 2, solution: withMean(form(target), m) })
  }
  /** The word's own sentence with the word taken out, and what the sentence means. */
  const inSentence = (target: string, from = own): Make => (r) => {
    const { example } = word(target)
    const text = example.en.replace(new RegExp(`(?<![\\p{L}’-])${form(target)}(?![\\p{L}’-])`, 'iu'), '____')
    const wrong = three(r, target, from, k => word(k).part === word(target).part) ?? three(r, target, from, () => true)
    if (!wrong || !text.includes('____') || text.startsWith('____')) return null
    const m = means(example.uz, example.ru)
    return single(r, l(`Bo‘sh joyga so‘z tanlang: **${text}** (${m.uz})`, `Выберите слово на место пропуска: **${text}** (${m.ru})`, `Choose the word for the gap: **${text}** (${m.en})`), form(target), wrong.map(form), { cols: 2, solution: withMean(example.en, m) })
  }
  const spell = (target: string): Make => (r) => {
    const text = form(target)
    if (!/^[a-z]{4,9}$/.test(text)) return null
    const i = r.int(1, text.length - 1)
    const right = text[i]!
    const vowels = 'aeiou'
    const near = r.shuffle([...(vowels.includes(right) ? vowels : 'bcdfghklmnprstvwy')].filter(c => c !== right)).slice(0, 3)
    const shown = [...text].map((c, k) => (k === i ? '_' : c)).join(' ')
    const m = mean(target)
    return single(r, l(`Qaysi harf tushib qolgan? **${shown}** (${m.uz})`, `Какая буква пропущена? **${shown}** (${m.ru})`, `Which letter is missing? **${shown}** (${m.en})`), right, near, { cols: 2, solution: withMean(text, m) })
  }
  const gap = (g: Gap): Make => r => single(r, l(`Bo‘sh joyga mosini tanlang: **${g.text}**`, `Выберите, что подходит: **${g.text}**`, `Choose what fits: **${g.text}**`), g.right, g.wrong, { cols: 1, solution: withMean(g.text.replace('____', g.right), means(g.uz, g.ru)) })
  const order = (i: number): Make => () => {
    const [text, uz, ru] = u.grammar.order[i]!
    const parts = text.split(' ')
    const m = means(uz, ru)
    return { ...base, type: 'order', stem: perLang(lg => `${{ uz: 'So‘zlardan gap tuzing', ru: 'Составьте предложение', en: 'Put the words in order' }[lg]}: ${m[lg]}`), items: parts.map(same), answer: { kind: 'order', value: LET.slice(0, parts.length) }, solution: withMean(text, m) } as Question
  }
  const reply = (i: number): Make => (r) => {
    const [ask, right] = u.talk.qa[i]!
    const wrong = r.shuffle(u.talk.qa.filter((_, k) => k !== i).map(q => q[1])).slice(0, 3)
    return single(r, l(`Mos javobni tanlang: **${ask}**`, `Выберите подходящий ответ: **${ask}**`, `Choose the right answer: **${ask}**`), right, wrong, { cols: 1, solution: same(`**${ask}** — **${right}**`) })
  }
  /** What is asked about the text; the answer shows the sentence that says it. */
  const reading = (r: Rng): Question[] => {
    const says = (n: number) => same(`**${u.story.sentences[n - 1]}**`)
    return [
      ...u.story.facts.map((f): Question => ({ ...base, type: 'true_false', stem: l(`To‘g‘ri yoki noto‘g‘ri? **${f.text}**`, `Верно или неверно? **${f.text}**`, `True or false? **${f.text}**`), answer: { kind: 'choice', value: f.true ? 'T' : 'F' }, solution: says(f.at) })),
      ...u.story.asks.map(c => single(r, same(`**${c.text}**`), c.right, c.wrong, { cols: 1, solution: says(c.at) }))
    ]
  }
  return { own, clash, findPicture, nameIt, meaning, wordFor, inSentence, spell, gap, order, reply, reading }
}

const rightOf = (q: Question) => (q.options && q.answer.kind === 'choice' ? optText(q.options[LET.indexOf(q.answer.value)]!, 'uz') : q.items)
const keyOf = (q: Question) => JSON.stringify([q.stem.uz, q.figure ?? '', rightOf(q)])
/** One question of each maker in turn until there are n; the same thing is not asked twice. */
export function take(r: Rng, from: Make[], n: number, seen = new Set<string>()): Question[] {
  const out: Question[] = []
  for (let i = 0; out.length < n; i++) {
    if (i > n * 40) throw new Error(`Only ${out.length} of ${n} questions`)
    const q = from[i % from.length]!(r)
    if (!q || seen.has(keyOf(q))) continue
    seen.add(keyOf(q))
    out.push(q)
  }
  return out
}

export function build(course: Course) {
  const r = rng(course.seed)
  const used = new Set<string>()
  const step = { premium: false, testMinutes: 12, minutes: null, summary: NONE }
  const quiz = (title: L, qs: Question[]) => ({ form: 'quiz', title, instructions: NONE, game: null, material: null, settings: SETTINGS, questions: qs.map(toFile) })
  const play = (title: L, game: object) => ({ form: 'game', title, instructions: NONE, game, material: null, settings: { ...SETTINGS, pass: 0 }, questions: [] })
  const lesson = (title: L, blocks: object[], exercises: object[]) => ({ ...step, kind: 'lesson', title, blocks, exercises })

  const parts = Array.from({ length: Math.ceil(course.units.length / course.perPart) }, (_, depth) => {
    const games = course.games[depth]!
    const typing = games.includes('write')
    const own = course.units.slice(depth * course.perPart, (depth + 1) * course.perPart)
    const mock: Question[] = []
    const units = own.map((u) => {
      const m = makers(u)
      m.own.forEach(k => used.add(k))
      const met: string[] = []
      const wordLessons = u.words.map((w) => {
        met.push(...w.keys)
        const from = [...met]
        const mixed = r.shuffle(w.keys)
        const know = (k: string, i: number): Make => q => (i % 2 ? m.nameIt(k, from) : m.findPicture(k, from))(q) ?? (i % 2 ? m.meaning(k, from) : m.wordFor(k, from))(q)
        const use = (k: string, i: number): Make => q => (i % 2 ? m.inSentence(k, from) : m.spell(k))(q) ?? m.wordFor(k, from)(q)
        const seen = new Set<string>()
        return lesson(w.title, [{ kind: 'words', words: w.keys }], [
          play(T.words, { type: 'words', words: w.keys, games }),
          quiz(T.wordQuiz, [...take(r, mixed.map(know), w.keys.length, seen), ...take(r, r.shuffle(w.keys).map(use), 4, seen)])
        ])
      })
      const g = u.grammar
      const whole = [...g.order, ...g.gaps.map(x => [x.text.replace('____', x.right), x.uz, x.ru] as const)].filter(([text], i, all) => /^[^.?!]+[.?!]$/.test(text) && text.split(' ').length <= 8 && text.split(' ').length > 2 && all.findIndex(o => o[0] === text) === i)
      const grammar = lesson(same(g.title), [{ kind: 'text', body: g.rule }], [
        ...(g.groups.length ? [play(T.groups, { type: 'groups', groups: g.groups.map(x => ({ name: x.name, items: x.items.map(same) })) })] : []),
        quiz(T.grammar, [...g.gaps.map(m.gap), ...g.order.map((_, i) => m.order(i))].map(make => make(r)!)),
        // Sentences are heard and typed only where words are typed too.
        ...(typing ? [play(T.sentences, { type: 'sentences', items: whole.map(([text, uz, ru]) => ({ text, meaning: means(uz, ru) })) })] : [])
      ])
      const talk = lesson(same(u.talk.title), [{ kind: 'text', body: perLang(lg => u.talk.phrases.map(([text, uz, ru]) => `**${text}** — ${means(uz, ru)[lg]}`).join('\n')) }], [
        play(T.answers, { type: 'match', items: u.talk.qa.map(([a, b]) => ({ left: same(a), right: same(b) })) }),
        quiz(T.replies, u.talk.qa.map((_, i) => m.reply(i)(r)!))
      ])
      const s = u.story
      const passage = s.sentences.map((x, i) => (s.breaks.includes(i) ? `\n\n${x}` : i ? ` ${x}` : x)).join('')
      const reading = lesson(same(s.title), [], [{
        form: 'reading', title: T.reading, instructions: l('Matnni o‘qing va savollarga javob bering.', 'Прочитайте текст и ответьте на вопросы.', 'Read the text and answer the questions.'), game: null,
        material: { title: same(s.title), passage: same(passage) }, settings: SETTINGS, questions: m.reading(r).map(toFile)
      }])

      const a = r.shuffle(m.own)
      const pictured = a.filter(k => !VAGUE.has(k))
      const orders = r.shuffle(g.order.map((_, i) => m.order(i)))
      const replies = r.shuffle(u.talk.qa.map((_, i) => m.reply(i)))
      const seen = new Set<string>()
      const test = [
        ...(pictured.length > 3 ? take(r, [...pictured.map(k => m.findPicture(k)), ...pictured.map(k => m.nameIt(k))], 2, seen) : take(r, a.map(k => m.meaning(k)), 2, seen)),
        ...take(r, a.slice(3).map(k => m.wordFor(k)), 1, seen), ...take(r, a.slice(5).concat(a).map(k => m.inSentence(k)), 2, seen), ...take(r, a.slice(7).concat(a).map(k => m.spell(k)), 1, seen),
        ...take(r, g.kept.map(m.gap), g.kept.length, seen), ...take(r, r.shuffle(g.gaps).map(m.gap), 1, seen), ...take(r, replies, 2, seen), ...take(r, orders, 1, seen)
      ]
      const b = r.shuffle(m.own)
      const seenMock = new Set<string>()
      mock.push(
        ...take(r, b.map(k => (q: Rng) => m.nameIt(k)(q) ?? m.meaning(k)(q)), 1, seenMock), ...take(r, b.slice(2).map(k => m.inSentence(k)), 1, seenMock), ...take(r, b.slice(4).map(k => m.meaning(k)), 1, seenMock),
        ...take(r, r.shuffle([...g.kept, ...g.gaps]).map(m.gap), 1, seenMock), ...take(r, replies.slice(2), 1, seenMock), ...take(r, orders.slice(1), 1, seenMock)
      )
      return {
        title: u.title, image: word(u.picture).image, emoji: '', chestCoins: 20, steps: [...wordLessons, grammar, talk, reading,
          { ...step, kind: 'review', title: T.review, blocks: [], exercises: [] },
          { ...step, kind: 'test', title: T.test, blocks: [], exercises: [], testQuestions: test.map(toFile) }]
      }
    })
    // Words first, then grammar and answers, whole sentences last.
    const questions = Array.from({ length: 6 }, (_, k) => mock.filter((_, i) => i % 6 === k)).flat()
    const [from, to] = [depth * course.perPart + 1, depth * course.perPart + own.length]
    const n = questions.length
    return { units, mock: { title: l(`${depth + 1}-sinov: ${from}–${to}-bo‘limlar`, `Тест ${depth + 1}: разделы ${from}–${to}`, `Test ${depth + 1}: units ${from}–${to}`), summary: l(`${n} ta savol, 25 daqiqa`, `Вопросов: ${n}, минут: 25`, `${n} questions, 25 minutes`), minutes: 25, premium: false, questions: questions.map(toFile) } }
  })
  return {
    app: 'mathmee-course', version: 3,
    course: { subject: 'en', /* The flag of its language. */ emoji: null, title: course.title, description: course.description, grade: null, premium: false, sequential: true },
    words: [...used].map(k => word(k)) as KidsWord[],
    units: parts.flatMap(p => p.units),
    mocks: parts.map(p => p.mock)
  }
}
export const COURSES = [KIDS_2, KIDS_3, KIDS_4, BEGINNER]

if (process.argv[1]?.endsWith('english/build.ts')) {
  for (const course of COURSES) {
    const data = build(course)
    const text = JSON.stringify(data)
    writeFileSync(`courses/${course.file}.json`, `${text}\n`)
    const steps = data.units.flatMap(u => u.steps)
    console.log(course.file, { units: data.units.length, lessons: steps.filter(s => s.kind === 'lesson').length, words: data.words.length, questions: text.split('"difficulty":').length - 1 }, `${Math.round(text.length / 1024)} KB`)
  }
}
