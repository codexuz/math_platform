/**
 * Checks the grammar-first English courses (A2, B1, B1+):
 *   npx tsx scripts/courses/rules/check.ts
 * The outline (rules, examples, mistakes, what the texts say), the import rules of every question, and every game
 * played many times.
 */
import { existsSync, readFileSync } from 'node:fs'
import { questionProblem } from '../../../shared/utils/bank'
import { mockQuestionProblem } from '../../../shared/utils/mocks'
import { askable, isRight, makeRounds, type GameSpec, type Word, type WordContext } from '../../../shared/utils/rounds'
import { DICTIONARY } from '../english/plan'
import { solve } from '../kids/solve'
import { LET, rng } from '../kit'
import { COURSES, type build } from './build'
import type { RuleWord } from './plan'

let problems = 0
let rounds = 0
let asked = 0
const bad = (where: string, what: string) => {
  if (++problems <= 80) console.log(`${where}: ${what}`)
}
interface Q { type: string, answer: { kind: string, value: string | string[] }, content: Record<'uz' | 'ru' | 'en', { stem: string, options?: string[], items?: string[], solution: string }> }
const LANGS = ['uz', 'ru', 'en'] as const
const RU = /[а-яё]/i
const repeats = (xs: string[]) => new Set(xs.map(x => x.toLowerCase())).size !== xs.length
const oddBold = (s: string) => (s.match(/\*\*/g)?.length ?? 0) % 2 === 1

// The outline itself.
for (const c of COURSES) {
  if (c.units.length !== 10) bad(c.file, `${c.units.length} units`)
  const titles = c.units.flatMap(u => u.rules.map(x => x.title))
  if (repeats(titles)) bad(c.file, 'a rule comes twice')
  for (const u of c.units) {
    const at = `${c.file} / ${u.title.en}`
    if (u.words.length !== 2 || u.words.some(w => w.keys.length !== 5)) bad(at, '2 × 5 words wanted')
    if (u.rules.length !== 2) bad(at, 'two rules wanted')
    for (const k of u.words.flatMap(w => w.keys)) {
      const w = DICTIONARY.get(k) as unknown as RuleWord
      const { hint } = w.notes.en!
      if (hint.uz.length > 300 || hint.ru.length > 300) bad(k, 'the hint is too long')
      if (RU.test(w.forms.uz + w.forms.en + w.example.uz + w.example.en)) bad(k, 'Cyrillic in Uzbek or English')
      if (!RU.test(w.forms.ru) || !RU.test(w.example.ru) || !RU.test(hint.ru)) bad(k, 'no Russian')
    }
    for (const x of u.rules) {
      const where = `${at} / ${x.title}`
      if (x.steps.length < 3 || x.steps.length > 4 || x.steps.some(s => LANGS.some(lg => !s[lg]))) bad(where, '3 or 4 steps in three languages wanted')
      for (const s of [x.picture, ...x.steps]) {
        if (LANGS.some(lg => !s[lg] || oddBold(s[lg]))) bad(where, `a star is missing: ${s.en}`)
        // A step that is only English is the same in every language.
        if (RU.test(s.uz + s.en) || (!RU.test(s.ru) && s.ru !== s.en)) bad(where, `the wrong alphabet: ${s.uz}`)
      }
      if (x.examples.length !== 3 || x.mistakes.length !== 2) bad(where, '3 examples and 2 mistakes wanted')
      if (x.gaps.length !== 4 || x.kept.length !== 2 || x.order.length !== 2) bad(where, 'the practice is not 4 + 2 + 2')
      for (const m of x.mistakes) if (m.wrong === m.right || LANGS.some(lg => !m.why[lg] || oddBold(m.why[lg]))) bad(where, `a mistake: ${m.wrong}`)
      for (const g of [...x.gaps, ...x.kept]) {
        if (g.text.split('____').length !== 2) bad(where, `one gap wanted: ${g.text}`)
        if (g.wrong.length !== 2 || repeats([g.right, ...g.wrong])) bad(where, `two other answers wanted: ${g.text}`)
        if (RU.test(g.text + g.right + g.wrong + g.uz) || !RU.test(g.ru)) bad(where, `the wrong alphabet: ${g.text}`)
      }
      if (repeats([...x.gaps, ...x.kept].map(g => g.text))) bad(where, 'a gap comes twice')
      if (x.groups.length === 1 || x.groups.some(g => g.items.length < 2)) bad(where, 'two groups of two things or more wanted')
      for (const [s, uz, ru] of [...x.order, ...x.examples]) if (RU.test(s + uz) || !RU.test(ru)) bad(where, `the wrong alphabet: ${s}`)
      for (const [s] of x.order) {
        const n = s.split(' ').length
        if (n < 3 || n > 8) bad(where, `${n} words to put in order: ${s}`)
        if (new Set(s.split(' ')).size !== n) bad(where, `a word twice: ${s}`)
      }
    }
    const { story: s } = u
    if (s.facts.length !== 3 || s.asks.length !== 2) bad(at, 'the text is asked about 3 + 2 times')
    if (s.facts.every(f => f.true) || s.facts.every(f => !f.true)) bad(at, 'the facts are all true or all false')
    for (const x of [...s.facts, ...s.asks]) if (!s.sentences[x.at - 1]) bad(at, `no sentence ${x.at}: ${x.text}`)
    for (const x of s.asks) if (x.wrong.length !== 2 || repeats([x.right, ...x.wrong])) bad(at, `two other answers wanted: ${x.text}`)
  }
}

for (const course of COURSES) {
  const file = JSON.parse(readFileSync(`courses/${course.file}.json`, 'utf8')) as ReturnType<typeof build>
  const { words } = file
  const pool = words.map((w, i) => ({ ...w, id: i + 1 })) as unknown as Word[]
  const text = JSON.stringify(file).replace(/\\[nrt]/g, ' ')
  // A letter of the other alphabet inside a word looks right and is wrong; a Russian ending after a dash is fine.
  const mixed = text.match(/(?=\p{L}*\p{Script=Latin})(?=\p{L}*\p{Script=Cyrillic})\p{L}+/gu)
  if (mixed) bad(course.file, `two alphabets in one word: ${[...new Set(mixed)].join(', ')}`)
  if (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(text)) bad(course.file, 'an emoji')

  for (const w of words) {
    if (w.image || w.emoji) bad(w.key, 'a picture')
    if (LANGS.some(lg => w.forms[lg].length > 60 || w.example[lg].length > 200)) bad(w.key, 'too long')
    const x: WordContext = { lang: 'en', own: 'uz', pool }
    const [q] = makeRounds({ id: 1, spec: { type: 'words', words: [w.key], games: ['gap'] } }, 1, Math.random, x)
    if (q && q.ask !== 'gap') bad(w.key, `the word is not in its sentence: ${w.example.en}`)
    const [meet] = makeRounds({ id: 1, spec: { type: 'words', words: [w.key], games: ['choose'] } }, 2, Math.random, { ...x, own: 'ru' }, { fresh: true })
    if (meet?.game !== 'meet' || !RU.test(meet.cards[0]!.hint ?? '')) bad(w.key, 'the hint is not on its card')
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
      if (oddBold(c.stem) || oddBold(c.solution)) bad(where, `a star is missing: ${c.stem}`)
    }
  }
  const several = (qs: unknown[], where: string, mock = false) => {
    qs.forEach((q, i) => question(q, `${where} #${i + 1}`, mock))
    const ids = (qs as Q[]).map(q => JSON.stringify([q.content.uz.stem, q.content.uz.options?.[LET.indexOf(q.answer.value as string)], q.content.uz.items]))
    ids.forEach((id, i) => ids.indexOf(id) !== i && bad(where, `asked twice: ${id}`))
  }
  for (const u of file.units) {
    const where = `${course.file} / ${u.title.en}`
    if (!existsSync(`public${u.image}`) || u.emoji) bad(where, 'the unit needs a picture that is here and no emoji')
    for (const s of u.steps) {
      for (const x of s.exercises as { form: string, game: GameSpec | null, material: { passage: Record<string, string> } | null, questions: unknown[] }[]) {
        if (x.form === 'reading' && (x.material?.passage.en?.length ?? 0) < 350) bad(where, 'the text is short')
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
              }
            }
          }
        }
      }
      if (s.kind === 'test') several((s as unknown as { testQuestions: unknown[] }).testQuestions, `${where} / test`)
    }
  }
  for (const mk of file.mocks) several(mk.questions, `${course.file} / ${mk.title.en}`, true)
}
console.log(`${asked} questions, ${rounds} game rounds, ${problems} problems`)
process.exit(problems ? 1 : 0)
