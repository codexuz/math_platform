/**
 * Writes the two spoken Russian courses in /courses, ready for Admin → Courses → Import:
 *   npx tsx scripts/courses/speak/build.ts
 * A unit is a week: words, phrases, a dialogue, words, a pattern, a dialogue, a story to retell, a speaking day,
 * a review and a test. A part ends with a mock test. Nothing hears the learner: what is said aloud is compared
 * with a sample, and the exercises check that it is understood and well put together.
 */
import { writeFileSync } from 'node:fs'
import { SETTINGS, single, take, type Make } from '../english/build'
import { DICTIONARY, word } from '../english/plan'
import { l, LET, perLang, rng, same, toFile, type L, type Lang, type Question, type Rng } from '../kit'
import { A1 } from './a1'
import { A2 } from './a2'
import { plain, stressed, type Course, type Dialogue, type Gap, type Line, type Pick, type Unit } from './plan'

const T = {
  words: l('So‘zlar o‘yini', 'Игра со словами', 'Word game'),
  wordQuiz: l('So‘zlarni tekshiring', 'Проверьте слова', 'Check the words'),
  phrases: l('Tayyor iboralar', 'Готовые фразы', 'Ready phrases'),
  pairs: l('Ibora va ma’nosi', 'Фраза и значение', 'Phrase and meaning'),
  phraseQuiz: l('Qanday aytasiz?', 'Как это сказать?', 'How do you say it?'),
  replies: l('Javob bering', 'Ответьте', 'Give the reply'),
  situations: l('Shu vaziyatda nima deysiz?', 'Что вы скажете?', 'What do you say?'),
  sentences: l('Gap tuzing', 'Составьте предложения', 'Build sentences'),
  rule: l('Qolipni mashq qiling', 'Потренируйте модель', 'Practise the pattern'),
  mistakes: l('Xatoni toping', 'Найдите ошибку', 'Find the mistake'),
  reading: l('Tushundingizmi?', 'Всё понятно?', 'Did you get it?'),
  day: l('Gapirish kuni', 'День разговора', 'Speaking day'),
  questions: l('Savolni tushuning', 'Поймите вопрос', 'Understand the question'),
  review: l('Takrorlash', 'Повторение', 'Review'),
  test: l('Hafta testi', 'Тест недели', 'Test of the week')
}
const SAY = {
  goal: l('Shu haftaning maqsadi', 'Цель недели', 'Goal of the week'),
  aloud: l('Har bir so‘zni ovoz chiqarib uch marta ayting: sekin, tez va gap ichida.', 'Произнесите каждое слово вслух три раза: медленно, быстро и в предложении.', 'Say every word aloud three times: slowly, fast and in a sentence.'),
  stress: l('So‘z ichidagi katta harf urg‘uni ko‘rsatadi: **менЯ зовУт**. O‘sha bo‘g‘inni kuchliroq ayting. Yozganda bunday katta harf qo‘yilmaydi.', 'Большая буква внутри слова показывает ударение: **менЯ зовУт**. Этот слог звучит сильнее. На письме так не выделяют.', 'A capital letter inside a word shows the stress: **менЯ зовУт**. Say that syllable more strongly. It is not written like this.'),
  sound: l('Talaffuz siri', 'Секрет произношения', 'How it sounds'),
  phrases: l('Yodlang va ayting', 'Выучите и скажите', 'Learn and say'),
  dialogue: l('Suhbat', 'Диалог', 'Dialogue'),
  how: l('Qanday gapiramiz', 'Как говорить', 'How to practise'),
  picture: l('Eslab qoling', 'Как запомнить', 'How to remember'),
  steps: l('Qolip', 'Модель', 'The pattern'),
  examples: l('Misollar', 'Примеры', 'Examples'),
  mistakes: l('Ko‘p uchraydigan xatolar', 'Частые ошибки', 'Common mistakes'),
  wrong: l('Noto‘g‘ri', 'Неверно', 'Wrong'),
  right: l('To‘g‘ri', 'Верно', 'Right'),
  story: l('Hikoya', 'История', 'Story'),
  retell: l('Endi o‘zingiz aytib bering', 'Теперь расскажите сами', 'Now tell it yourself'),
  sample: l('Namuna', 'Образец', 'A sample'),
  answer: l('Ovoz chiqarib javob bering', 'Ответьте вслух', 'Answer aloud'),
  start: l('Boshlanishi', 'Начало', 'Begin with'),
  tasks: l('Hayotda sinab ko‘ring', 'Попробуйте в жизни', 'Try it in real life'),
  check: l('Yozuvingizni eshiting va tekshiring', 'Послушайте запись и проверьте себя', 'Listen to your recording and check')
}
/** What to do with the first dialogue of a week, and with the second. */
const HOW = [
  [
    l('Ikkala rolni ovoz chiqarib uch marta o‘qing.', 'Прочитайте обе роли вслух три раза.', 'Read both parts aloud three times.'),
    l('Ruscha qatorlarni qo‘lingiz bilan yoping va tarjimasiga qarab ruscha ayting.', 'Закройте русские строки рукой и скажите их по переводу.', 'Cover the Russian lines and say them from the translation.'),
    l('Do‘stingiz bilan rollarga bo‘lib o‘ynang. Yolg‘iz bo‘lsangiz, ikki xil ovozda gapiring.', 'Разыграйте диалог с другом. Если вы одни, говорите двумя голосами.', 'Act it out with a friend. On your own, use two voices.')
  ],
  [
    l('Bir marta o‘qing, keyin ekranga qaramay ayting.', 'Прочитайте один раз, потом скажите, не глядя на экран.', 'Read it once, then say it without looking.'),
    l('Ismlar, joylar, vaqt va narsalarni o‘zingiznikiga almashtiring.', 'Замените имена, места, время и вещи на свои.', 'Change the names, places, times and things to your own.'),
    l('Suhbat tugagach to‘xtamang: yana ikkita gap qo‘shing.', 'Не останавливайтесь в конце: добавьте ещё две фразы.', 'Don’t stop at the end: add two more lines.')
  ]
]
const RETELL = [
  l('Hikoyani ovoz chiqarib o‘qing.', 'Прочитайте историю вслух.', 'Read the story aloud.'),
  l('Ruscha gaplarni yoping va o‘zbekchasiga qarab ruscha ayting.', 'Закройте русский текст и скажите его по переводу.', 'Cover the Russian and say it from the translation.'),
  l('Hech narsaga qaramay, 4–5 ta gapda aytib bering. Xato qilsangiz ham to‘xtamang.', 'Расскажите историю в 4–5 предложениях, никуда не глядя. Не останавливайтесь из-за ошибок.', 'Tell it in 4–5 sentences without looking. Keep going even if you slip.')
]
const CHECK = [
  l('To‘xtab qolmadimmi? Belgilangan vaqtgacha gapirdimmi?', 'Я говорил(а) без долгих пауз? Хватило времени?', 'Did I keep going for the whole time?'),
  l('Shu haftaning kamida 5 ta so‘zi va 3 ta iborasini ishlatdimmi?', 'Есть ли у меня 5 слов и 3 фразы этой недели?', 'Did I use 5 words and 3 phrases of this week?'),
  l('Hafta qolipini to‘g‘ri aytdimmi? Xato bo‘lsa, yana bir marta yozib oling.', 'Верно ли я использовал(а) модель недели? Если нет, запишите ещё раз.', 'Was the pattern right? If not, record it once more.')
]
const NONE = l('', '', '')

const base = { difficulty: 1 }
const text = (f: (lang: Lang) => string) => ({ kind: 'text', body: perLang(f) })
const list = (xs: L[], lg: Lang) => xs.map((x, i) => `${i + 1}. ${x[lg]}`).join('\n')
/** The learner reads the site in Uzbek; in Russian or English the meaning stays Uzbek where there is no other. */
const mean = (k: string): L => ({ ...word(k).forms, ru: word(k).forms.uz })
const form = (k: string) => word(k).forms.ru
const known = (ru: string, uz: string) => same(`**${ru}** — ${uz}`)
const spoken = (n: number) => perLang((lg) => {
  const [m, s] = [Math.floor(n / 60), n % 60]
  const unit = { uz: ['daqiqa', 'soniya'], ru: ['мин', 'с'], en: ['min', 'sec'] }[lg]
  return [m ? `${m} ${unit[0]}` : '', s ? `${s} ${unit[1]}` : ''].filter(Boolean).join(' ')
})
/** Whole sentences that can be put together: 3 to 8 words, none twice. */
export const buildable = (lines: Line[]) => lines.flatMap(([ru, uz]) => {
  const [a, b] = [ru, uz].map(s => plain(s!).split(/(?<=[.?!])\s+/)) as [string[], string[]]
  return a.length === b.length ? a.map((s, i): Line => [s, b[i]!]) : []
}).filter(([s], i, all) => {
  const parts = s.replace(/[.?!]$/, '').split(' ')
  return /^[^.?!«»—:…]+[.?!]$/.test(s) && parts.length > 2 && parts.length < 9 && new Set(parts.map(p => p.toLowerCase())).size === parts.length && all.findIndex(o => o[0] === s) === i
})

/** The question makers of a unit. */
function makers(u: Unit) {
  const own = u.words.flatMap(w => w.keys)
  const three = (r: Rng, target: string, from: string[], ok: (k: string) => boolean = () => true): string[] | null => {
    const out: string[] = []
    const differ = (a: string, b: string) => form(a) !== form(b) && mean(a).uz !== mean(b).uz && mean(a).en !== mean(b).en
    for (const k of r.shuffle(from)) if (out.length < 3 && ok(k) && [target, ...out].every(o => differ(o, k))) out.push(k)
    return out.length === 3 ? out : null
  }
  const meaning = (k: string, from = own): Make => (r) => {
    const wrong = three(r, k, from)
    return wrong && single(r, l(`**${form(k)}** nimani bildiradi?`, `Что значит **${form(k)}**?`, `What does **${form(k)}** mean?`), mean(k), wrong.map(mean), { cols: 2, solution: known(form(k), mean(k).uz) })
  }
  const wordFor = (k: string, from = own): Make => (r) => {
    const wrong = three(r, k, from)
    return wrong && single(r, l(`Ruschasini tanlang: **${mean(k).uz}**`, `Выберите по-русски: **${mean(k).uz}**`, `Choose the Russian word: **${mean(k).en}**`), form(k), wrong.map(form), { cols: 2, solution: known(form(k), mean(k).uz) })
  }
  const inSentence = (k: string, from = own): Make => (r) => {
    const { example } = word(k)
    const shown = example.ru.replace(new RegExp(`(?<![\\p{L}-])${form(k)}(?![\\p{L}-])`, 'iu'), '____')
    const wrong = three(r, k, from, o => word(o).part === word(k).part) ?? three(r, k, from)
    if (!wrong || !shown.includes('____') || shown.startsWith('____')) return null
    return single(r, l(`Bo‘sh joyga so‘z tanlang: **${shown}** (${example.uz})`, `Выберите слово на место пропуска: **${shown}** (${example.uz})`, `Choose the word for the gap: **${shown}** (${example.uz})`), form(k), wrong.map(form), { cols: 2, solution: known(example.ru, example.uz) })
  }
  const phrase = (i: number): Make => (r) => {
    const p = u.phrases[i]!
    const wrong = r.shuffle(u.phrases.filter(o => o !== p)).slice(0, 2).map(o => plain(o.ru))
    return single(r, l(`Ruscha qanday aytasiz? **${p.uz}**`, `Как это сказать по-русски? **${p.uz}**`, `How do you say it in Russian? **${p.en}**`), plain(p.ru), wrong, { cols: 1, solution: known(plain(p.ru), p.uz) })
  }
  const reply = (p: Pick): Make => r => single(r, l(`Mos javobni tanlang: **${p.ask}**`, `Выберите подходящий ответ: **${p.ask}**`, `Choose the right reply: **${p.ask}**`), p.right, p.wrong, { cols: 1, solution: same(`— **${p.ask}**\n— **${p.right}**`) })
  const situation = (p: Pick): Make => r => single(r, same(p.ask), p.right, p.wrong, { cols: 1, solution: same(`**${p.right}**`) })
  /** The first lines of a dialogue, to be put in order. */
  const lines = (d: Dialogue): Make => () => {
    const items = d.lines.slice(0, 4).map(x => plain(x[0]))
    return { ...base, type: 'order', stem: l('Suhbatni tartib bilan tiklang.', 'Восстановите порядок диалога.', 'Put the dialogue in order.'), items: items.map(same), answer: { kind: 'order', value: LET.slice(0, items.length) }, solution: same(items.map(x => `— ${x}`).join('\n')) } as Question
  }
  const gap = (g: Gap): Make => r => single(r, l(`Bo‘sh joyga mosini tanlang: **${g.text}**`, `Выберите, что подходит: **${g.text}**`, `Choose what fits: **${g.text}**`), g.right, g.wrong, { cols: 1, solution: known(g.text.replace('____', g.right), g.uz) })
  const order = ([ru, uz]: Line): Make => () => {
    const parts = ru.split(' ')
    return { ...base, type: 'order', stem: l(`So‘zlardan gap tuzing: ${uz}`, `Составьте предложение: ${uz}`, `Put the words in order: ${uz}`), items: parts.map(same), answer: { kind: 'order', value: LET.slice(0, parts.length) }, solution: known(ru, uz) } as Question
  }
  const x = u.rule
  const rights = [...new Set([...x.examples.map(e => plain(e[0])), ...x.mistakes.map(m => m.right), ...x.gaps.map(g => g.text.replace('____', g.right)), ...x.order.map(o => o[0])])]
  const mistake = (i: number): Make => (r) => {
    const m = x.mistakes[i]!
    return single(r, l('Qaysi gapda xato bor?', 'В каком предложении есть ошибка?', 'Which sentence has a mistake?'), m.wrong, r.shuffle(rights.filter(s => s !== m.right)).slice(0, 3), { cols: 1, solution: perLang(lg => `${SAY.right[lg]}: **${m.right}** ${stressed(m.why)}`) })
  }
  const story = (r: Rng): Question[] => {
    const says = (n: number) => known(plain(u.story.sentences[n - 1]![0]), u.story.sentences[n - 1]![1])
    return [
      ...u.story.facts.map((f): Question => ({ ...base, type: 'true_false', stem: l(`To‘g‘ri yoki noto‘g‘ri? **${f.text}**`, `Верно или неверно? **${f.text}**`, `True or false? **${f.text}**`), answer: { kind: 'choice', value: f.true ? 'T' : 'F' }, solution: says(f.at) })),
      ...u.story.asks.map(c => single(r, same(`**${c.ask}**`), c.right, c.wrong, { cols: 1, solution: says(c.at) }))
    ]
  }
  return { own, meaning, wordFor, inSentence, phrase, reply, situation, lines, gap, order, mistake, story }
}

export function build(course: Course) {
  const r = rng(course.seed)
  const stress = new Map<string, string>()
  const step = { premium: false, testMinutes: 12, minutes: null, summary: NONE }
  const quiz = (title: L, qs: Question[]) => ({ form: 'quiz', title, instructions: NONE, game: null, material: null, settings: SETTINGS, questions: qs.map(toFile) })
  const play = (title: L, game: object) => ({ form: 'game', title, instructions: NONE, game, material: null, settings: { ...SETTINGS, pass: 0 }, questions: [] })
  const sentences = (lines: Line[]) => play(T.sentences, { type: 'sentences', items: buildable(lines).map(([ru, uz]) => ({ text: ru, meaning: same(uz) })) })
  const lesson = (title: L, blocks: object[], exercises: object[]) => ({ ...step, kind: 'lesson', title, blocks, exercises })
  const games = ['choose', 'pairs', 'listen', 'gap', ...(course.typing ? ['write'] : [])]
  const both = (xs: Line[]) => xs.map(([ru, uz]) => `**${stressed(ru)}**\n${uz}`).join('\n\n')

  const parts = Array.from({ length: Math.ceil(course.units.length / course.perPart) }, (_, depth) => {
    const own = course.units.slice(depth * course.perPart, (depth + 1) * course.perPart)
    const mock: Question[][] = []
    const units = own.map((u, at) => {
      const m = makers(u)
      const all = (makes: Make[]) => makes.map(make => make(r)!)
      for (const [k, s] of Object.entries(u.stress)) stress.set(k, s)
      const week = depth * course.perPart + at
      const [from, to] = course.seconds
      const time = spoken(Math.round((from + (to - from) * week / (course.units.length - 1)) / 10) * 10)

      const words = u.words.map((w, i) => {
        const seen = new Set<string>()
        const use = (k: string): Make => q => m.inSentence(k, w.keys)(q) ?? m.wordFor(k, w.keys)(q)
        return lesson(w.title, [
          text(lg => (i ? SAY.aloud[lg] : `**${SAY.goal[lg]}**\n${u.can[0]!.toUpperCase()}${u.can.slice(1)}.\n\n${SAY.aloud[lg]} ${SAY.stress[lg]}`)),
          { kind: 'words', words: w.keys }
        ], [
          play(T.words, { type: 'words', words: w.keys, games }),
          quiz(T.wordQuiz, [...take(r, r.shuffle(w.keys).map((k, n) => (n % 2 ? m.meaning(k, w.keys) : m.wordFor(k, w.keys))), 4, seen), ...take(r, r.shuffle(w.keys).map(use), 4, seen)])
        ])
      })
      const phrases = lesson(T.phrases, [
        text(lg => `**${SAY.phrases[lg]}**\n\n${both(u.phrases.map(p => [p.ru, lg === 'en' ? p.en : p.uz]))}`),
        text(lg => `**${SAY.sound[lg]}**\n${stressed(u.sound)}`)
      ], [
        play(T.pairs, { type: 'match', items: u.phrases.map(p => ({ left: same(plain(p.ru)), right: l(p.uz, p.uz, p.en) })) }),
        quiz(T.phraseQuiz, all(r.shuffle(u.phrases.map((_, i) => m.phrase(i)))))
      ])
      const talks = u.talks.map((d, i) => lesson(d.title, [
        text(lg => `**${SAY.dialogue[lg]}**\n\n${both(d.lines.map(([ru, uz]) => [`— ${ru}`, uz]))}`),
        text(lg => `**${SAY.how[lg]}**\n${list(HOW[i]!, lg)}`)
      ], [
        quiz(T.replies, all([...d.replies.map(m.reply), m.lines(d)])),
        sentences(d.lines),
        quiz(T.situations, all(d.situations.map(m.situation)))
      ]))
      const x = u.rule
      const rule = lesson(same(plain(x.title)), [
        text(lg => `**${SAY.picture[lg]}**\n${stressed(x.picture)}`),
        text(lg => `**${SAY.steps[lg]}**\n${x.steps.map((s, i) => `${i + 1}. ${stressed(s)}`).join('\n')}`),
        text(lg => `**${SAY.examples[lg]}**\n${x.examples.map(([ru, uz]) => `**${stressed(ru)}** — ${uz}`).join('\n')}`),
        text(lg => `**${SAY.mistakes[lg]}**\n${x.mistakes.map(k => `${SAY.wrong[lg]}: ${k.wrong}\n${SAY.right[lg]}: **${k.right}**\n${stressed(k.why)}`).join('\n\n')}`)
      ], [
        quiz(T.rule, all([...x.gaps.map(m.gap), ...x.order.map(m.order)])),
        quiz(T.mistakes, all(x.mistakes.map((_, i) => m.mistake(i)))),
        sentences([...x.examples, ...x.order, ...x.gaps.map((g): Line => [g.text.replace('____', g.right), g.uz])])
      ])
      const s = u.story
      const story = lesson(same(plain(s.title)), [
        text(lg => `**${SAY.story[lg]}**\n\n${both(s.sentences)}`),
        text(lg => `**${SAY.retell[lg]}**\n${list(RETELL, lg)}`)
      ], [{
        form: 'reading', title: T.reading, instructions: l('Matnni o‘qing va savollarga javob bering.', 'Прочитайте текст и ответьте на вопросы.', 'Read the text and answer the questions.'), game: null,
        material: { title: same(plain(s.title)), passage: same(s.sentences.map(y => plain(y[0])).join(' ')) }, settings: SETTINGS, questions: m.story(r).map(toFile)
      }, sentences(s.sentences)])
      const day = lesson(T.day, [
        text(lg => ({
          uz: `**Bugun siz gapirasiz**\nMaqsad: to‘xtamay **${time.uz}** gapirish.\n1. Namunani ovoz chiqarib o‘qing.\n2. Savollarga bittadan ovoz chiqarib javob bering.\n3. Javoblaringizni ulab, telefoningizga yozib oling.`,
          ru: `**Сегодня говорите вы**\nЦель: говорить без остановки **${time.ru}**.\n1. Прочитайте образец вслух.\n2. Ответьте вслух на каждый вопрос.\n3. Соедините ответы и запишите себя на телефон.`,
          en: `**Today you speak**\nGoal: keep talking for **${time.en}**.\n1. Read the sample aloud.\n2. Answer every question aloud.\n3. Join your answers and record yourself on your phone.`
        })[lg]),
        text(lg => `**${SAY.sample[lg]}**\n\n${both(u.model)}`),
        text(lg => `**${SAY.answer[lg]}**\n\n${u.speak.map((q, i) => `${i + 1}. **${stressed(q.ask)}**\n${q.uz}\n${SAY.start[lg]}: ${stressed(q.start)}`).join('\n\n')}`),
        text(lg => `**${SAY.check[lg]}**\n${list(CHECK, lg)}`),
        text(lg => `**${SAY.tasks[lg]}**\n${u.tasks.map((t, i) => `${i + 1}. ${stressed(t)}`).join('\n')}`)
      ], [
        play(T.questions, { type: 'match', items: u.speak.map(q => ({ left: same(plain(q.ask)), right: same(q.uz) })) }),
        sentences(u.model)
      ])

      const replies = u.talks.flatMap(d => d.replies.map(m.reply))
      const situations = u.talks.flatMap(d => d.situations.map(m.situation))
      const mistakes = x.mistakes.map((_, i) => m.mistake(i))
      const questions = (n: { word: number, use: number, talk: number, gaps: number }, turn: number) => {
        const seen = new Set<string>()
        const keys = r.shuffle(m.own)
        return [
          ...take(r, keys.map(k => m.meaning(k)), n.word, seen), ...take(r, keys.slice(6).map(k => m.inSentence(k)), n.use, seen),
          ...take(r, r.shuffle(replies), n.talk, seen), ...take(r, r.shuffle(situations), n.talk, seen),
          ...take(r, r.shuffle(x.kept.map(m.gap)), n.gaps, seen), ...take(r, mistakes.slice(turn), 1, seen), ...take(r, x.order.slice(turn).map(m.order), 1, seen)
        ]
      }
      const test = questions({ word: 2, use: 2, talk: 2, gaps: 2 }, 0)
      mock.push(questions({ word: 1, use: 1, talk: 1, gaps: 2 }, 1))
      return {
        title: u.title, image: word(u.picture).image, emoji: '', chestCoins: 20, steps: [words[0]!, phrases, talks[0]!, words[1]!, rule, talks[1]!, story, day,
          { ...step, kind: 'review', title: T.review, blocks: [], exercises: [] },
          { ...step, kind: 'test', title: T.test, blocks: [], exercises: [], testQuestions: test.map(toFile) }]
      }
    })
    const questions = mock[0]!.flatMap((_, k) => mock.map(qs => qs[k]!))
    const [first, last] = [depth * course.perPart + 1, depth * course.perPart + own.length]
    const n = questions.length
    return { units, mock: { title: l(`${depth + 1}-sinov: ${first}–${last}-haftalar`, `Тест ${depth + 1}: недели ${first}–${last}`, `Test ${depth + 1}: weeks ${first}–${last}`), summary: l(`${n} ta savol, 30 daqiqa`, `Вопросов: ${n}, минут: 30`, `${n} questions, 30 minutes`), minutes: 30, premium: false, questions: questions.map(toFile) } }
  })
  const asWord = ([k, s]: [string, string]) => {
    const w = DICTIONARY.get(k)!
    const at = stressed(s)
    // One syllable needs no mark.
    return { ...w, notes: at === s ? {} : { ru: { hint: l(`Urg‘u: ${at}`, `Ударение: ${at}`, `Stress: ${at}`) } } }
  }
  return {
    app: 'mathmee-course', version: 3,
    course: { subject: 'ru', /* The flag of its language. */ emoji: null, title: course.title, description: course.description, grade: null, premium: false, sequential: true },
    words: [...stress].map(asWord),
    units: parts.flatMap(p => p.units),
    mocks: parts.map(p => p.mock)
  }
}
export const COURSES = [A1, A2]

if (process.argv[1]?.endsWith('speak/build.ts')) {
  for (const course of COURSES) {
    const data = build(course)
    const json = JSON.stringify(data)
    writeFileSync(`courses/${course.file}.json`, `${json}\n`)
    const steps = data.units.flatMap(u => u.steps)
    console.log(course.file, { units: data.units.length, steps: steps.length, words: data.words.length, questions: json.split('"difficulty":').length - 1 }, `${Math.round(json.length / 1024)} KB`)
  }
}
