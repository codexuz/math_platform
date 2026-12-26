/**
 * Checks the English courses after Kids 1:
 *   npx tsx scripts/courses/english/check.ts
 * The outline (sentences, wrong answers, what the texts say), the pictures, the import rules of every question, and every
 * game played many times.
 */
import { existsSync, readFileSync } from 'node:fs'
import { questionProblem } from '../../../shared/utils/bank'
import { mockQuestionProblem } from '../../../shared/utils/mocks'
import { askable, isRight, makeRounds, type GameSpec, type Word, type WordContext } from '../../../shared/utils/rounds'
import { solve } from '../kids/solve'
import { LET, rng } from '../kit'
import { COURSES, type build } from './build'
import { VAGUE, word } from './plan'

let problems = 0
let rounds = 0
let asked = 0
const bad = (where: string, what: string) => {
  if (++problems <= 60) console.log(`${where}: ${what}`)
}
interface Q { type: string, answer: { kind: string, value: string | string[] }, content: Record<'uz' | 'ru' | 'en', { stem: string, options?: string[], items?: string[], figure?: string, solution: string }> }
const LANGS = ['uz', 'ru', 'en'] as const
const keyIn = (text: string) => /\/img\/words\/([a-z0-9-]+)\.webp/.exec(text)?.[1]
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u
const same = (xs: string[]) => new Set(xs.map(x => x.toLowerCase())).size !== xs.length

// The outline itself.
const taughtIn = new Map<string, string>()
for (const c of COURSES) {
  for (const u of c.units) {
    const where = `${c.file} / ${u.title.en}`
    const own = u.words.flatMap(w => w.keys)
    if (own.length < 12 || own.length > 13 || new Set(own).size !== own.length) bad(where, `${own.length} words`)
    if (!own.includes(u.picture)) bad(where, `its picture is of ${u.picture}`)
    // The days of the week cannot be drawn: that unit asks for the parts of the day by pictures.
    if (own.filter(k => !VAGUE.has(k)).length < 2) bad(where, 'few words with a clear picture')
    for (const k of u.clashes.flat()) if (!own.includes(k)) bad(where, `a clash with ${k}, which is not in the unit`)
    for (const k of own) {
      const id = `${c.file} ${k}`
      if (taughtIn.has(id)) bad(where, `${k} is already in ${taughtIn.get(id)}`)
      taughtIn.set(id, where)
    }
    const g = u.grammar
    if (g.gaps.length !== 4 || g.kept.length !== 2 || g.order.length !== 3) bad(where, 'grammar is not 4 + 2 + 3')
    for (const x of [...g.gaps, ...g.kept]) {
      if (x.text.split('____').length !== 2) bad(where, `one gap wanted: ${x.text}`)
      if (x.wrong.length !== 2 || same([x.right, ...x.wrong])) bad(where, `two other answers wanted: ${x.text}`)
      if (/[а-яё]/i.test(x.text + x.right + x.wrong + x.uz) || !/[а-яё]/i.test(x.ru)) bad(where, `the wrong alphabet: ${x.text}`)
    }
    if (g.groups.length === 1) bad(where, 'one group to sort into')
    for (const x of g.groups) if (x.items.length < 2) bad(where, `a group needs two things or more: ${x.name.en}`)
    for (const [text] of g.order) {
      const n = text.split(' ').length
      if (n < 3 || n > 8) bad(where, `${n} words to put in order: ${text}`)
    }
    if (u.talk.qa.length !== 4 || same(u.talk.qa.map(q => q[1])) || same(u.talk.qa.map(q => q[0]))) bad(where, 'four different questions and answers wanted')
    const s = u.story
    if (s.facts.length !== 3 || s.asks.length !== 2) bad(where, 'the text is asked about 3 + 2 times')
    if (s.facts.every(f => f.true) || s.facts.every(f => !f.true)) bad(where, 'the facts are all true or all false')
    for (const x of [...s.facts, ...s.asks]) if (!s.sentences[x.at - 1]) bad(where, `no sentence ${x.at}: ${x.text}`)
    for (const x of s.asks) if (x.wrong.length !== 2 || same([x.right, ...x.wrong])) bad(where, `two other answers wanted: ${x.text}`)
  }
}

for (const course of COURSES) {
  const file = JSON.parse(readFileSync(`courses/${course.file}.json`, 'utf8')) as ReturnType<typeof build>
  const words = file.words
  const pool = words.map((w, i) => ({ ...w, id: i + 1 })) as unknown as Word[]
  const byKey = new Map(words.map(w => [w.key, w]))
  const clashes = course.units.flatMap(u => u.clashes)
  const clash = (a: string, b: string) => clashes.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
  const text = JSON.stringify(file).replace(/\\[nrt]/g, ' ')

  // A letter of the other alphabet inside a word looks right and is wrong.
  const mixed = text.match(/(?=\p{L}*\p{Script=Latin})(?=\p{L}*\p{Script=Cyrillic})\p{L}+/gu)
  if (mixed) bad(course.file, `two alphabets in one word: ${[...new Set(mixed)].join(', ')}`)
  if (EMOJI.test(text)) bad(course.file, `an emoji: ${EMOJI.exec(text)![0]}`)

  for (const w of words) {
    if (!existsSync(`public${w.image}`)) bad(w.key, 'no picture')
    if (!/^[a-z\s’-]+$/i.test(w.forms.en)) bad(w.key, `not written in English: ${w.forms.en}`)
    if (/[а-яё]/i.test(w.forms.uz + w.example.uz + w.example.en)) bad(w.key, 'Cyrillic in Uzbek or English')
    if (!/[а-яё]/i.test(w.forms.ru) || !/[а-яё]/i.test(w.example.ru)) bad(w.key, 'no Russian')
    const x: WordContext = { lang: 'en', own: 'uz', pool }
    const [q] = makeRounds({ id: 1, spec: { type: 'words', words: [w.key], games: ['gap'] } }, 1, Math.random, x)
    if (q && q.ask !== 'gap') bad(w.key, `the word is not in its sentence: ${w.example.en}`)
  }

  const question = (raw: unknown, where: string, mock: boolean) => {
    const q = raw as Q
    asked++
    const why = questionProblem(q.type as never, q.content as never, q.answer as never) ?? (mock ? mockQuestionProblem(q.type as never) : null)
    if (why) bad(where, `${why} ${q.content.uz.stem}`)
    for (const lg of LANGS) {
      const c = q.content[lg]
      if (/undefined|null|\[object/.test(JSON.stringify(c))) bad(where, `a hole: ${c.stem}`)
      if (c.options && new Set(c.options).size !== c.options.length) bad(where, `the same option twice: ${c.options}`)
    }
    if (q.type !== 'single') return
    const { options = [], figure } = q.content.uz
    const at = LET.indexOf(q.answer.value as string)
    const right = keyIn(options[at] ?? '') ?? keyIn(figure ?? '')
    if (!right) return
    for (const [i, o] of options.entries()) {
      const k = keyIn(o) ?? words.find(w => w.forms.en === o)?.key
      if (k && i !== at && clash(k, right)) bad(where, `${k} also fits the picture of ${right}`)
    }
    if (VAGUE.has(right)) bad(where, `asked by the picture alone: ${right}`)
  }
  const several = (qs: unknown[], where: string, mock = false) => {
    qs.forEach((q, i) => question(q, `${where} #${i + 1}`, mock))
    const ids = (qs as Q[]).map(q => JSON.stringify([q.content.uz.stem, q.content.uz.figure, q.content.uz.options?.[LET.indexOf(q.answer.value as string)], q.content.uz.items]))
    ids.forEach((id, i) => ids.indexOf(id) !== i && bad(where, `asked twice: ${id}`))
  }
  const taught = new Set<string>()
  for (const [ui, u] of file.units.entries()) {
    const where = `${course.file} / ${u.title.en}`
    const typing = course.games[Math.floor(ui / course.perPart)]!.includes('write')
    if (!existsSync(`public${u.image}`) || u.emoji) bad(where, 'the unit needs a picture and no emoji')
    for (const s of u.steps) {
      for (const b of s.blocks as { kind: string, words?: string[] }[]) for (const k of b.words ?? []) taught.add(k)
      for (const x of s.exercises as { form: string, game: GameSpec | null, material: { passage: Record<string, string> } | null, questions: unknown[] }[]) {
        if (x.form === 'reading' && LANGS.some(lg => (x.material?.passage[lg]?.length ?? 0) < (course === COURSES[0] ? 150 : 200))) bad(where, 'the text is short')
        several(x.questions, `${where} / ${s.title.en}`)
        if (!x.game) continue
        for (const mine of LANGS) {
          for (let seed = 1; seed <= 8; seed++) {
            const r = rng(seed * 7919)
            for (const q of makeRounds({ id: 1, spec: x.game }, 7, () => r.int(0, 999999) / 1e6, { lang: 'en', own: mine, pool }, { fresh: true })) {
              if (q.game === 'meet') continue
              rounds++
              for (const at of [q, askable(q)]) {
                const move = solve(at)
                if (move === undefined || !isRight(at, move)) bad(where, `cannot be won: ${JSON.stringify(at).slice(0, 200)}`)
                if (at.game === 'write' && !typing) bad(where, `typing too early: ${JSON.stringify(at).slice(0, 160)}`)
              }
            }
          }
        }
      }
      if (s.kind === 'test') several((s as unknown as { testQuestions: unknown[] }).testQuestions, `${where} / test`)
    }
  }
  for (const mk of file.mocks) several(mk.questions, `${course.file} / ${mk.title.en}`, true)
  for (const w of words) if (!taught.has(w.key)) bad(w.key, 'is in no lesson')
  for (const k of taught) if (!byKey.has(k) || !word(k)) bad(k, 'is not among the words')
}
console.log(`${asked} questions, ${rounds} game rounds, ${problems} problems`)
process.exit(problems ? 1 : 0)
