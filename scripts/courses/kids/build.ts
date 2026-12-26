/**
 * Writes the first language courses in /courses, ready for Admin → Courses → Import:
 *   npx tsx scripts/courses/kids/build.ts
 * A unit is two word lessons, a talk, letters, a review and a test; a level ends with a mock test.
 */
import { writeFileSync } from 'node:fs'
import { choice, l, LET, optText, perLang, rng, same, toFile, type L, type Lang, type Question, type Rng } from '../kit'
import { ENGLISH } from './english'
import type { KidsCourse, KidsUnit, Phrase } from './plan'
import { RUSSIAN } from './russian'
import { word, WORDS, type KidsWord } from './words'

const SETTINGS = { tries: null, pass: 60, minutes: null, pick: null, shuffleQuestions: false, shuffleOptions: false, partial: true, answers: 'each', marking: 'teacher' }
const T = {
  words: l('So‘zlar o‘yini', 'Игра со словами', 'Word game'),
  pictures: l('Rasmlar', 'Картинки', 'Pictures'),
  answers: l('Savol va javob', 'Вопрос и ответ', 'Questions and answers'),
  groups: l('Guruhlarga ajrating', 'Разложите по группам', 'Sort into groups'),
  sentences: l('Gap tuzing', 'Составьте предложение', 'Build sentences'),
  letters: l('Harflar', 'Буквы', 'Letters'),
  review: l('Takrorlash', 'Повторение', 'Review'),
  test: l('Bo‘lim testi', 'Тест по разделу', 'Unit test')
}
const NONE = l('', '', '')

const PEOPLE = 'boy girl friend sister brother'.split(' ')
/** Pictures that also show the other thing: a boy runs in the picture of "run". They never stand side by side. */
const CLASHES: string[][] = [
  ...'hello bye please thank-you yes no run jump swim sing dance read write draw play eat drink sleep father mother family baby teacher queen doll head hair'.split(' ').map(k => [k, ...PEOPLE]),
  PEOPLE,
  ...'toy|ball doll car robot teddy balloon bicycle kite drum train blocks plane duck;hello|bye;bye|door;teddy|bear;schoolhouse|house;mother|baby;father|baby;family|mother father grandmother baby;eat|soup;drink|water milk;read|book;write|notebook pencil pen table;draw|house;play|ball;sleep|bed;room|bed window lamp;garden|tree flower apple;tree|fir-tree apple garden;head|eye ear nose mouth hair;mouth|tooth;hand|finger;orange|juice;coat|jacket;house|door window;jump|dance run;star|fir-tree;swim|water;cup|tea milk water;tea|juice;thank-you|box;kitchen|cup;dress|girl;hat|head;name|friend'
    .split(';').flatMap((line) => {
      const [a, rest] = line.split('|')
      return rest!.split(' ').map(b => [a!, b])
    })
]
export const clash = (a: string, b: string) => a === b || CLASHES.some(c => c.includes(a) && c.includes(b) && (c.length === 2 || c[0] === a || c[0] === b || c === PEOPLE))

const picture = (key: string) => `![](${word(key).image})`
const FIGURE = {
  /** A ball in, on and under an open box; drawn, as the place is the whole question. */
  place: (at: 'in' | 'on' | 'under') => {
    const ball = (y: number) => `<circle cx="150" cy="${y}" r="24" fill="#ef4444" stroke="#3b2a5c" stroke-width="3"/><circle cx="142" cy="${y - 8}" r="5" fill="#fff" opacity=".7"/>`
    const box = at === 'in'
      ? `<path d="M90 84h120v78H90z" fill="#c98f55" stroke="#3b2a5c" stroke-width="3"/>${ball(92)}<path d="M90 104h120v58H90z" fill="#e0ab70" stroke="#3b2a5c" stroke-width="3"/>`
      : at === 'on'
        ? `<path d="M90 90h120v72H90z" fill="#e0ab70" stroke="#3b2a5c" stroke-width="3"/><path d="M90 108h120" stroke="#3b2a5c" stroke-width="3"/>${ball(65)}`
        : `<path d="M80 40h140v66H80z" fill="#e0ab70" stroke="#3b2a5c" stroke-width="3"/><path d="M80 58h140M88 106v56M212 106v56" fill="none" stroke="#3b2a5c" stroke-width="5"/>${ball(138)}`
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 190">${box}<path d="M40 164h220" stroke="#8b83a3" stroke-width="3" stroke-linecap="round"/></svg>`
  }
}

type Make = (r: Rng) => Question | null

/** Everything that depends on the language taught. */
function makers(course: KidsCourse) {
  const { lang } = course
  const form = (k: string) => word(k).forms[lang]
  /** The meaning in the learner's language; in Uzbek for one who learns through the language taught. */
  const mean = (k: string): L => ({ ...word(k).forms, [lang]: word(k).forms.uz })
  const other: Lang = lang === 'en' ? 'ru' : 'en'
  const means = (uz: string, o: string): L => ({ uz, ru: uz, en: uz, [other]: o })
  const withMean = (text: string, m: L): L => perLang(lg => `**${text}** — ${m[lg]}`)
  const base = { difficulty: 1 }
  /** Three others whose pictures, spelling and meaning all differ. Numbers and colours stay among themselves. */
  const three = (r: Rng, target: string, known: string[], ok: (k: string) => boolean = () => true): string[] | null => {
    const own = word(target).category
    const closed = (c: string) => c === 'numbers' || c === 'colours'
    const fits = (k: string) => !clash(k, target) && ok(k) && form(k) !== form(target) && (closed(own) || closed(word(k).category) ? word(k).category === own : true)
    const out: string[] = []
    for (const k of [...r.shuffle(known), ...r.shuffle([...WORDS.keys()])]) {
      if (out.length < 3 && fits(k) && !out.some(o => clash(o, k) || form(o) === form(k))) out.push(k)
    }
    return out.length === 3 ? out : null
  }
  const single = (r: Rng, stem: L, right: Question['options'] extends (infer O)[] | undefined ? O : never, wrong: (string | L)[], rest: Partial<Question> & { solution: L }): Question =>
    ({ ...base, type: 'single', stem, ...choice(r, right, wrong, wrong.length + 1), ...rest })

  const findPicture = (target: string, known: string[]): Make => (r) => {
    const wrong = three(r, target, known)
    return wrong && single(r, l(`Rasmini toping: **${form(target)}**`, `Найдите картинку: **${form(target)}**`, `Find the picture: **${form(target)}**`), picture(target), wrong.map(picture), { cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const nameIt = (target: string, known: string[]): Make => (r) => {
    const wrong = three(r, target, known)
    return wrong && single(r, l('Rasmga mos so‘zni tanlang.', 'Выберите слово к картинке.', 'Choose the word for the picture.'), form(target), wrong.map(form), { figure: word(target).image, cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const meaning = (target: string, known: string[]): Make => (r) => {
    const wrong = three(r, target, known)
    return wrong && single(r, l(`**${form(target)}** nimani bildiradi?`, `Что значит **${form(target)}**?`, `What does **${form(target)}** mean?`), mean(target), wrong.map(mean), { cols: 2, solution: withMean(form(target), mean(target)) })
  }

  // ---------- Letters ----------
  const abc = course.alphabet
  const at = (up: string) => abc.find(a => a.up === up)!
  const starts = (k: string, a: { low: string }) => form(k).toLowerCase().startsWith(a.low)
  /** "English word", "Russian word": the picture alone would bring up the word of the child's own language. */
  const its = lang === 'en' ? l('inglizcha', 'английское', 'English') : l('ruscha', 'русское', 'Russian')
  const small = (up: string, met: string[]): Make => (r) => {
    const a = at(up)
    const near = r.shuffle([...new Set([...met, ...abc.map(x => x.up)])].filter(x => x !== up)).slice(0, 3).map(x => at(x).low)
    return single(r, l(`Kichik harfini toping: **${a.up}**`, `Найдите маленькую букву: **${a.up}**`, `Find the small letter: **${a.up}**`), a.low, near, { cols: 2, solution: same(`**${a.up} ${a.low}**`) })
  }
  const byLetter = (up: string, known: string[]): Make => (r) => {
    const a = at(up)
    if (!a.words.length) return null
    const target = r.pick(a.words)
    const wrong = three(r, target, known, k => (a.inside ? !form(k).toLowerCase().includes(a.low) : !starts(k, a)))
    const stem = a.inside
      ? l(`Qaysi ${its.uz} so‘zda **${a.low}** harfi bor?`, `Какое ${its.ru} слово с буквой **${a.low}** внутри?`, `Which ${its.en} word has the letter **${a.low}** in it?`)
      : l(`Qaysi ${its.uz} so‘z **${a.up} ${a.low}** harfi bilan boshlanadi?`, `Какое ${its.ru} слово начинается с буквы **${a.up} ${a.low}**?`, `Which ${its.en} word begins with **${a.up} ${a.low}**?`)
    return wrong && single(r, stem, picture(target), wrong.map(picture), { cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const firstLetter = (up: string, met: string[]): Make => (r) => {
    const a = at(up)
    if (a.inside || !a.words.length) return null
    const target = r.pick(a.words)
    const near = r.shuffle([...new Set([...met, ...abc.filter(x => !x.inside).map(x => x.up)])].filter(x => x !== up)).slice(0, 3)
    return single(r, l(`Rasmga qarang. Uning ${its.uz} nomi qaysi harf bilan boshlanadi?`, `Посмотрите на картинку. С какой буквы начинается это ${its.ru} слово?`, `Look at the picture. Which letter does its ${its.en} word begin with?`), up, near, { figure: word(target).image, cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const missing = (up: string, met: string[]): Make => (r) => {
    const a = at(up)
    const target = a.words.length ? r.pick(a.words) : ''
    if (!target || !/^\p{L}{3,8}$/u.test(form(target))) return null
    const text = form(target).toLowerCase()
    const i = text.indexOf(a.low)
    const near = r.shuffle([...new Set([...met, ...abc.map(x => x.up)])].filter(x => x !== up)).slice(0, 3).map(x => at(x).low)
    const gap = [...text].map((c, k) => (k === i ? '_' : c)).join(' ')
    return single(r, l(`Qaysi harf tushib qolgan? **${gap}**`, `Какая буква пропущена? **${gap}**`, `Which letter is missing? **${gap}**`), a.low, near, { figure: word(target).image, cols: 2, solution: withMean(form(target), mean(target)) })
  }
  const next = (): Make => (r) => {
    const i = r.int(0, abc.length - 4)
    const row = abc.slice(i, i + 3).map(x => x.up).join(', ')
    const right = abc[i + 3]!.up
    const wrong = r.shuffle(abc.filter((x, k) => k < i || k > i + 3).map(x => x.up)).slice(0, 3)
    return single(r, l(`Keyingi harf qaysi? **${row}, …**`, `Какая буква следующая? **${row}, …**`, `Which letter comes next? **${row}, …**`), right, wrong, { cols: 2, solution: same(`**${row}, ${right}**`) })
  }

  // ---------- Talk ----------
  const reply = (u: KidsUnit, i: number): Make => (r) => {
    const [ask, right] = u.talk.qa[i]!
    return single(r, l(`Mos javobni tanlang: **${ask}**`, `Выберите подходящий ответ: **${ask}**`, `Choose the right answer: **${ask}**`), right, u.talk.qa.filter((_, k) => k !== i).map(q => q[1]), { cols: 1, solution: same(`**${ask}** — **${right}**`) })
  }
  const gap = (u: KidsUnit, i: number): Make => (r) => {
    const [sentence, right, wrong, uz, o] = u.talk.gaps[i]!
    return single(r, l(`Bo‘sh joyga so‘z tanlang: **${sentence}**`, `Выберите слово на место пропуска: **${sentence}**`, `Choose the word for the gap: **${sentence}**`), right, wrong, { cols: 1, solution: withMean(sentence.replace('____', right), means(uz, o)) })
  }
  const order = (u: KidsUnit, i: number): Make => () => {
    const [text, uz, o] = u.talk.order[i]!
    const parts = text.split(' ')
    const m = means(uz, o)
    return { ...base, type: 'order', stem: perLang(lg => `${{ uz: 'So‘zlardan gap tuzing', ru: 'Составьте предложение', en: 'Put the words in order' }[lg]}: ${m[lg]}`), items: parts.map(same), answer: { kind: 'order', value: LET.slice(0, parts.length) }, solution: withMean(text, m) } as Question
  }
  const place = (u: KidsUnit, i: number): Make => (r) => {
    const p = u.talk.places!
    return single(r, l('Rasmga mos gapni tanlang.', 'Выберите предложение к картинке.', 'Choose the sentence for the picture.'), p[i]!, p.filter((_, k) => k !== i), { cols: 1, figure: FIGURE.place((['in', 'on', 'under'] as const)[i]!), solution: same(`**${p[i]}**`) })
  }
  const talk = (u: KidsUnit): Make[] => [
    ...u.talk.gaps.map((_, i) => gap(u, i)), ...(u.talk.places ?? []).map((_, i) => place(u, i)), ...u.talk.order.map((_, i) => order(u, i))
  ]
  return { form, mean, means, findPicture, nameIt, meaning, small, byLetter, firstLetter, missing, next, reply, gap, order, place, talk, at }
}

const rightOf = (q: Question) => (q.options && q.answer.kind === 'choice' ? optText(q.options[LET.indexOf(q.answer.value)]!, 'uz') : q.items)
const keyOf = (q: Question) => JSON.stringify([q.stem.uz, q.figure ?? '', rightOf(q)])
/** One question of each maker in turn until there are n; the same thing is not asked twice in one place. */
function take(r: Rng, from: Make[], n: number): Question[] {
  const seen = new Set<string>()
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

export function build(course: KidsCourse) {
  const r = rng(course.seed)
  const m = makers(course)
  const { lang } = course
  const used = new Set<string>()
  const known: string[] = []
  const met: string[] = []
  const base = { premium: false, testMinutes: 10, minutes: null, summary: NONE }
  const quiz = (title: L, qs: Question[]) => ({ form: 'quiz', title, instructions: NONE, game: null, material: null, settings: SETTINGS, questions: qs.map(toFile) })
  const play = (title: L, game: object) => ({ form: 'game', title, instructions: NONE, game, material: null, settings: { ...SETTINGS, pass: 0 }, questions: [] })
  const lesson = (title: L, blocks: object[], exercises: object[]) => ({ ...base, kind: 'lesson', title, blocks, exercises })
  const phrase = ([text, uz, o]: Phrase) => perLang(lg => `**${text}** — ${m.means(uz, o)[lg]}`)

  let first = 1
  const parts = course.parts.map((part, depth) => {
    // Reading and typing come step by step: pictures and sounds first, sentences later, typing last.
    const games = [['choose', 'truefalse', 'pairs', 'listen'], ['choose', 'truefalse', 'pairs', 'listen', 'gap'], ['choose', 'pairs', 'listen', 'gap', 'write']][depth]!
    const forMock: Make[][] = []
    const units = part.units.map((u) => {
      const own = u.words.flatMap(w => w.keys)
      const wordLessons = u.words.map((w) => {
        w.keys.forEach(k => used.add(k))
        const near = [...w.keys, ...known]
        known.push(...w.keys.filter(k => !known.includes(k)))
        const mixed = r.shuffle(w.keys)
        return lesson(w.title, [{ kind: 'words', words: w.keys }], [
          play(T.words, { type: 'words', words: w.keys, games }),
          quiz(T.pictures, take(r, mixed.map((k, i) => (i % 2 ? m.nameIt(k, near) : m.findPicture(k, near))).concat(mixed.map((k, i) => (i % 2 ? m.findPicture(k, near) : m.nameIt(k, near)))), 8))
        ])
      })
      const talkBody = perLang(lg => `${u.talk.phrases.map(p => phrase(p)[lg]).join('\n')}\n\n${u.talk.rule[lg]}`)
      const talkLesson = lesson(same(u.talk.title), [{ kind: 'text', body: talkBody }], [
        play(T.answers, { type: 'match', items: u.talk.qa.map(([a, b]) => ({ left: same(a), right: same(b) })) }),
        ...(u.talk.groups ? [play(T.groups, { type: 'groups', groups: u.talk.groups.map(g => ({ name: g.name, items: g.items.map(same) })) })] : []),
        quiz(T.sentences, take(r, m.talk(u), m.talk(u).length)),
        // Whole sentences are heard and typed only in the last part.
        ...(depth === 2 ? [play(T.sentences, { type: 'sentences', items: [...u.talk.order, ...u.talk.phrases.filter(p => /^[^.?!]+ [^.?!]+[.?!]$/.test(p[0]))].filter((p, i, all) => all.findIndex(q => q[0] === p[0]) === i).map(([text, uz, o]) => ({ text, meaning: m.means(uz, o) })) })] : [])
      ])

      const whole = !u.letters.length
      met.push(...u.letters)
      const ups = whole ? met : u.letters
      const shows = u.letters.flatMap(up => m.at(up).words)
      shows.forEach(k => used.add(k))
      const line = (up: string) => {
        const a = m.at(up)
        const words = [...a.words.map(k => m.form(k)), ...(a.like ? [a.like] : [])]
        return `**${a.up} ${a.low}** — ${words.join(', ')}`
      }
      const all = perLang(lg => `${{ uz: 'Butun alifbo', ru: 'Весь алфавит', en: 'The whole alphabet' }[lg]}: **${course.alphabet.map(a => a.up).join(' ')}**`)
      const last = met.length === course.alphabet.length
      const body = perLang(lg => [...(whole ? [] : u.letters.map(line)), ...(last ? [all[lg]] : [])].join('\n'))
      const about = (up: string): Make[] => [m.small(up, met), m.byLetter(up, known), m.firstLetter(up, met), m.missing(up, met)]
      const perKind = ups.length ? [0, 1, 2, 3].flatMap(k => r.shuffle(ups).map(up => about(up)[k]!)) : []
      const letterAsks = last ? [...perKind, ...Array.from({ length: 4 }, () => m.next())] : perKind
      const letterLesson = lesson(whole ? l('Butun alifbo', 'Весь алфавит', 'The whole alphabet') : same(u.letters.map(up => `${up} ${m.at(up).low}`).join(', ')), [{ kind: 'text', body }, ...(shows.length ? [{ kind: 'words', words: shows }] : [])], [
        quiz(T.letters, take(r, whole ? [...Array.from({ length: 4 }, () => m.next()), ...r.shuffle(perKind)] : letterAsks, 8)),
        ...(shows.length >= 2 ? [play(T.words, { type: 'words', words: shows, games: games.filter(g => g !== 'gap' && g !== 'write') })] : [])
      ])
      known.push(...shows.filter(k => !known.includes(k)))

      const pics = r.shuffle(own)
      const letterAsk = () => r.shuffle(ups).flatMap(up => r.shuffle(about(up)).slice(0, 2))
      const parts: [Make[], number][] = [
        [pics.map(k => m.findPicture(k, own)), 2], [pics.slice(2).map(k => m.nameIt(k, own)), 2], [pics.slice(4).concat(pics).map(k => m.meaning(k, own)), 1],
        [letterAsk(), 2], [r.shuffle(u.talk.gaps.map((_, i) => m.gap(u, i))), 1], [r.shuffle(u.talk.qa.map((_, i) => m.reply(u, i))), 1], [r.shuffle(u.talk.order.map((_, i) => m.order(u, i))), 1]
      ]
      const test = { ...base, kind: 'test', title: T.test, blocks: [], exercises: [], testQuestions: parts.flatMap(([from, n]) => take(r, from, n)).map(toFile) }
      const later = r.shuffle(own)
      forMock.push([m.findPicture(later[0]!, own), m.nameIt(later[1]!, own), r.pick([m.reply(u, r.int(0, u.talk.qa.length - 1)), m.gap(u, r.int(0, u.talk.gaps.length - 1))]), ...letterAsk().slice(0, 4), m.order(u, r.int(0, u.talk.order.length - 1)), m.meaning(later[2]!, own)])
      const review = { ...base, kind: 'review', title: T.review, blocks: [], exercises: [] }
      return { title: u.title, emoji: u.emoji, chestCoins: 20, steps: [...wordLessons, talkLesson, letterLesson, review, test] }
    })
    const each = Math.floor(20 / units.length)
    // Every unit gives its pictures first, then letters and sentences; easier kinds stand first in the test.
    const wanted = forMock.flatMap(([find, name, talk, ...rest]) => take(r, [find!, name!, talk!, ...rest], each)).concat(take(r, forMock.map(f => f.at(-1)!), 20 - each * units.length))
    const rank = (q: Question) => (q.type === 'order' ? 3 : q.cols === 1 ? 2 : /^Rasm(ini|ga mos)/.test(q.stem.uz) ? 0 : 1)
    const questions = wanted.map((q, i) => ({ q, i })).sort((a, b) => rank(a.q) - rank(b.q) || a.i - b.i).map(x => x.q)
    const last = first + units.length - 1
    const mocks = [{ title: l(`${depth + 1}-sinov: ${first}–${last}-bo‘limlar`, `Тест ${depth + 1}: разделы ${first}–${last}`, `Test ${depth + 1}: units ${first}–${last}`), summary: l('20 ta savol, 20 daqiqa', 'Вопросов: 20, минут: 20', '20 questions, 20 minutes'), minutes: 20, premium: false, questions: questions.map(toFile) }]
    first = last + 1
    return { units, mocks }
  })
  return {
    app: 'mathmee-course', version: 2,
    course: { subject: lang, /* The flag of its language. */ emoji: null, title: course.title, description: course.description, premium: false, sequential: true },
    words: [...used].map(k => word(k)) as KidsWord[],
    levels: [{ ...course.level, units: parts.flatMap(p => p.units), mocks: parts.flatMap(p => p.mocks) }]
  }
}
export const COURSES = [ENGLISH, RUSSIAN]

if (process.argv[1]?.endsWith('kids/build.ts')) {
  for (const course of COURSES) {
    const data = build(course)
    writeFileSync(`courses/${course.file}.json`, `${JSON.stringify(data)}\n`)
    const steps = data.levels.flatMap(v => v.units.flatMap(u => u.steps))
    console.log(course.file, { levels: data.levels.length, units: data.levels.flatMap(v => v.units).length, lessons: steps.filter(s => s.kind === 'lesson').length, words: data.words.length, questions: JSON.stringify(data).split('"solution":').length / 3 | 0 }, `${Math.round(JSON.stringify(data).length / 1024)} KB`)
  }
}
