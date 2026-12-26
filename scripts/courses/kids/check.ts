/**
 * Checks the first language courses:
 *   npx tsx scripts/courses/kids/check.ts
 * Pictures, sentences and letters of every word, the import rules of every question, and every game played many times.
 */
import { existsSync, readFileSync } from 'node:fs'
import { questionProblem } from '../../../shared/utils/bank'
import { mockQuestionProblem } from '../../../shared/utils/mocks'
import { askable, isRight, makeRounds, type GameSpec, type Move, type Round, type Word, type WordContext } from '../../../shared/utils/rounds'
import { LET, rng } from '../kit'
import { clash, COURSES, type build } from './build'

let problems = 0
let rounds = 0
let asked = 0
const bad = (where: string, what: string) => {
  if (++problems <= 60) console.log(`${where}: ${what}`)
}
interface Q { type: string, answer: { kind: string, value: string | string[] }, content: Record<'uz' | 'ru' | 'en', { stem: string, options?: string[], items?: string[], figure?: string, solution: string }> }
const keyIn = (text: string) => /\/img\/words\/([a-z0-9-]+)\.webp/.exec(text)?.[1]

/** The right move of a round, as a learner makes it. */
function solve(q: Round): Move | undefined {
  switch (q.game) {
    case 'meet': return []
    case 'choose': return q.right
    case 'truefalse': return Number(q.right)
    case 'write': return q.answers[0]
    case 'select': return q.right
    case 'sort': return q.cards.map(c => c.bin)
    case 'pairs': return q.left.map((_, i) => [i, q.right.findIndex(x => x.of === i)] as [number, number])
    case 'order': {
      const used = new Set<number>()
      return q.answer.map((a) => {
        const i = q.tiles.findIndex((t, k) => t === a && !used.has(k))
        used.add(i)
        return i
      })
    }
  }
}

for (const course of COURSES) {
  const file = JSON.parse(readFileSync(`courses/${course.file}.json`, 'utf8')) as ReturnType<typeof build>
  const { lang } = course
  const words = file.words
  const pool = words.map((w, i) => ({ ...w, id: i + 1 })) as unknown as Word[]
  const byKey = new Map(words.map(w => [w.key, w]))
  const own = lang === 'en' ? /^[a-zA-Z\s-]+$/ : /^[а-яёА-ЯЁ\s-]+$/

  // A letter of the other alphabet inside a word looks right and is wrong.
  const mixed = JSON.stringify(file).replace(/\\[nrt]/g, ' ').match(/(?=\p{L}*\p{Script=Latin})(?=\p{L}*\p{Script=Cyrillic})\p{L}+/gu)
  if (mixed) bad(course.file, `two alphabets in one word: ${[...new Set(mixed)].join(', ')}`)
  for (const a of course.alphabet) {
    if (!own.test(a.up) || !own.test(a.low)) bad(a.up, 'is not of this alphabet')
    for (const k of a.words) {
      const text = byKey.get(k)?.forms[lang].toLowerCase() ?? ''
      if (a.inside ? !text.includes(a.low) || text.startsWith(a.low) : !text.startsWith(a.low)) bad(a.up, `${text} does not show the letter`)
    }
  }
  if (course.alphabet.length !== (lang === 'en' ? 26 : 33) || new Set(course.alphabet.map(a => a.up)).size !== course.alphabet.length) bad(course.file, 'the alphabet is not whole')
  const met = course.parts.flatMap(v => v.units.flatMap(u => u.letters))
  if (met.length !== course.alphabet.length || new Set(met).size !== met.length) bad(course.file, 'a letter is never taught, or twice')

  for (const w of words) {
    if (!existsSync(`public${w.image}`)) bad(w.key, 'no picture')
    if (!own.test(w.forms[lang])) bad(w.key, `not written in ${lang}: ${w.forms[lang]}`)
    if (/[а-яё]/i.test(w.forms.uz + w.forms.en + w.example.uz + w.example.en)) bad(w.key, 'Cyrillic in Uzbek or English')
    // The gap game needs the word in its sentence as it is.
    const x: WordContext = { lang, own: 'uz', pool }
    const [q] = makeRounds({ id: 1, spec: { type: 'words', words: [w.key], games: ['gap'] } }, 1, Math.random, x)
    if (q && q.ask !== 'gap') bad(w.key, `the word is not in its sentence: ${w.example[lang]}`)
  }

  const question = (raw: unknown, where: string, mock: boolean) => {
    const q = raw as Q
    asked++
    const why = questionProblem(q.type as never, q.content as never, q.answer as never) ?? (mock ? mockQuestionProblem(q.type as never) : null)
    if (why) bad(where, `${why} ${q.content.uz.stem}`)
    for (const lg of ['uz', 'ru', 'en'] as const) {
      const c = q.content[lg]
      if (/undefined|null|\[object/.test(JSON.stringify(c))) bad(where, `a hole: ${c.stem}`)
      for (const o of [...c.options ?? [], q.content.uz.figure ?? '']) {
        const k = keyIn(o)
        if (k && !existsSync(`public/img/words/${k}.webp`)) bad(where, `no picture ${k}`)
      }
      if (c.options && new Set(c.options).size !== c.options.length) bad(where, `the same option twice: ${c.options}`)
    }
    if (q.type !== 'single') return
    const { options = [], figure } = q.content.uz
    const at = LET.indexOf(q.answer.value as string)
    const keys = options.map(keyIn)
    keys.forEach((a, i) => keys.forEach((b, j) => a && b && i < j && (i === at || j === at) && clash(a, b) && bad(where, `${a} and ${b} look alike: ${q.content.uz.stem}`)))
    const shown = figure ? keyIn(figure) : undefined
    if (shown) {
      for (const [i, o] of options.entries()) {
        const k = words.find(w => w.forms[lang] === o)?.key
        if (k && i !== at && clash(k, shown)) bad(where, `${o} also fits the picture of ${shown}`)
      }
    }
  }
  const several = (qs: unknown[], where: string, mock = false) => {
    qs.forEach((q, i) => question(q, `${where} #${i + 1}`, mock))
    const ids = (qs as Q[]).map(q => JSON.stringify([q.content.uz.stem, q.content.uz.figure, q.content.uz.options?.[LET.indexOf(q.answer.value as string)]]))
    ids.forEach((id, i) => ids.indexOf(id) !== i && bad(where, `asked twice: ${id}`))
  }
  const taught = new Set<string>()
  // Typing comes in the last part of the course only.
  const typing = course.parts.slice(0, -1).flatMap(p => p.units).length
  if (file.levels.length !== 1) bad(course.file, 'more than one level')
  for (const level of file.levels) {
    for (const [ui, u] of level.units.entries()) {
      const where = `${course.file} / ${u.title.en}`
      const siblings: { id: number, spec: GameSpec }[] = []
      for (const s of u.steps) {
        for (const b of s.blocks as { kind: string, words?: string[] }[]) {
          for (const k of b.words ?? []) {
            taught.add(k)
            if (!byKey.has(k)) bad(where, `no word ${k}`)
          }
        }
        for (const x of s.exercises as { game: GameSpec | null, questions: unknown[] }[]) {
          several(x.questions, `${where} / ${s.title.en}`)
          if (!x.game) continue
          siblings.push({ id: 1, spec: x.game })
          for (const mine of ['uz', 'ru', 'en'] as const) {
            for (let seed = 1; seed <= 12; seed++) {
              const r = rng(seed * 7919)
              for (const q of makeRounds({ id: 1, spec: x.game }, 7, () => r.int(0, 999999) / 1e6, { lang, own: mine, pool }, { fresh: true })) {
                if (q.game === 'meet') continue
                rounds++
                for (const at of [q, askable(q)]) {
                  const move = solve(at)
                  if (move === undefined || !isRight(at, move)) bad(where, `cannot be won: ${JSON.stringify(at).slice(0, 200)}`)
                  if (at.game === 'write' && ui < typing) bad(where, `typing too early: ${JSON.stringify(at).slice(0, 160)}`)
                }
              }
            }
          }
        }
        if (s.kind === 'test') several((s as unknown as { testQuestions: unknown[] }).testQuestions, `${where} / test`)
      }
      if (!siblings.length) bad(where, 'nothing to review')
    }
    for (const mk of level.mocks) several(mk.questions, `${course.file} / ${mk.title.en}`, true)
  }
  for (const w of words) if (!taught.has(w.key)) bad(w.key, 'is in no lesson')
}
console.log(`${asked} questions, ${rounds} game rounds, ${problems} problems`)
process.exit(problems ? 1 : 0)
