/**
 * Checks the two spoken Russian courses:
 *   npx tsx scripts/courses/speak/check.ts          (--stress lists words that are stressed in two ways)
 * The outline (counts, alphabets, a stress mark on every word that needs one), the import rules of the file and of
 * every question, and every game played many times.
 */
import { existsSync, readFileSync } from 'node:fs'
import { questionProblem } from '../../../shared/utils/bank'
import { mockQuestionProblem } from '../../../shared/utils/mocks'
import { askable, isRight, makeRounds, type GameSpec, type Word, type WordContext } from '../../../shared/utils/rounds'
import { word } from '../english/plan'
import { solve } from '../kids/solve'
import { LANGS, LET, rng } from '../kit'
import { buildable, COURSES, type build } from './build'
import { plain } from './plan'

let problems = 0
let rounds = 0
let asked = 0
const bad = (where: string, what: string) => {
  if (++problems <= 80) console.log(`${where}: ${what}`)
}
interface Q { type: string, answer: { value: string | string[] }, content: Record<'uz' | 'ru' | 'en', { stem: string, options?: string[], items?: string[], solution: string }> }
const RU = /[а-яё]/i
const LATIN = /[a-z]/i
const repeats = (xs: string[]) => new Set(xs.map(x => x.toLowerCase())).size !== xs.length
const oddBold = (s: string) => (s.match(/\*\*/g)?.length ?? 0) % 2 === 1

/** How each word is stressed, wherever it stands. */
const ways = new Map<string, Set<string>>()
/** Every Russian word of two syllables or more carries one mark; ё is always stressed. */
const marked = (where: string, s: string) => {
  if (LATIN.test(s)) bad(where, `Latin letters in Russian: ${s}`)
  for (const w of s.match(/[а-яё'-]+/gi) ?? []) {
    const vowels = w.match(/[аеиоуыэюяё]/gi)?.length ?? 0
    const marks = w.match(/'/g)?.length ?? 0
    if (/[^аеиоуыэюя]'/i.test(w) || marks > 1 || (vowels > 1 && !marks && !/ё/i.test(w)) || (vowels < 2 && marks)) bad(where, `the stress of «${w}»: ${s}`)
    const key = plain(w).toLowerCase()
    ways.set(key, (ways.get(key) ?? new Set()).add(w.toLowerCase()))
  }
}
const uzbek = (where: string, s: string) => {
  if (!s || RU.test(s)) bad(where, `not Uzbek: ${s}`)
}
const bare = (where: string, s: string) => {
  if (LATIN.test(s) || s.includes('\'') || !RU.test(s)) bad(where, `plain Russian wanted: ${s}`)
}

for (const c of COURSES) {
  if (c.units.length !== 8) bad(c.file, `${c.units.length} units`)
  for (const u of c.units) {
    const at = `${c.file} / ${u.title.en}`
    if (u.words.length !== 2 || u.words.some(w => w.keys.length !== 8) || repeats(u.words.flatMap(w => w.keys))) bad(at, `2 × 8 words wanted: ${u.words.map(w => w.keys.length)}`)
    for (const [k, s] of Object.entries(u.stress)) {
      marked(at, s)
      if (word(k).forms.ru.split(',')[0]!.replace(/ \(.*/, '') !== plain(s)) bad(at, `${k}: ${word(k).forms.ru} is not ${plain(s)}`)
      uzbek(at, word(k).forms.uz)
    }
    if (u.phrases.length !== 8 || repeats(u.phrases.map(p => p.ru)) || repeats(u.phrases.map(p => p.uz))) bad(at, '8 phrases wanted')
    for (const p of u.phrases) {
      marked(at, p.ru)
      uzbek(at, p.uz)
      uzbek(at, p.en)
    }
    uzbek(at, u.can)
    for (const s of [u.sound, u.rule.picture, ...u.rule.steps, ...u.rule.mistakes.map(m => m.why)]) if (!s || oddBold(s)) bad(at, `a star is missing: ${s}`)
    if (u.talks.length !== 2) bad(at, 'two dialogues wanted')
    for (const d of u.talks) {
      const where = `${at} / ${d.title.uz}`
      if (d.lines.length < 6 || d.lines.length > 7 || d.replies.length !== 3 || d.situations.length !== 3) bad(where, 'the dialogue is not 6 lines, 3 replies, 3 situations')
      if (!buildable(d.lines).length) bad(where, 'no sentence to build')
      for (const [ru, uz] of d.lines) {
        marked(where, ru)
        uzbek(where, uz)
      }
      for (const p of [...d.replies, ...d.situations]) {
        for (const s of [p.right, ...p.wrong]) bare(where, s)
        if (p.wrong.length !== 2 || repeats([p.right, ...p.wrong])) bad(where, `two other replies wanted: ${p.ask}`)
      }
      for (const p of d.replies) bare(where, p.ask)
      for (const p of d.situations) uzbek(where, p.ask)
    }
    const x = u.rule
    if (x.steps.length !== 4 || x.examples.length !== 3 || x.mistakes.length !== 2 || x.gaps.length !== 4 || x.kept.length !== 2 || x.order.length !== 2) bad(at, 'the pattern is not 4 steps, 3 examples, 2 mistakes, 4 + 2 gaps, 2 sentences')
    for (const g of [...x.gaps, ...x.kept]) {
      if (g.text.split('____').length !== 2 || g.wrong.length !== 2 || repeats([g.right, ...g.wrong])) bad(at, `one gap and two other answers wanted: ${g.text}`)
      bare(at, g.text)
      uzbek(at, g.uz)
    }
    for (const m of x.mistakes) if (m.wrong === m.right) bad(at, `a mistake: ${m.wrong}`)
    for (const o of x.order) if (buildable([o]).length !== 1) bad(at, `cannot be put in order: ${o[0]}`)
    const s = u.story
    if (s.sentences.length !== 8 || s.facts.length !== 3 || s.asks.length !== 2) bad(at, 'the story is not 8 sentences, 3 facts, 2 questions')
    if (s.facts.every(f => f.true) || s.facts.every(f => !f.true)) bad(at, 'the facts are all true or all false')
    for (const f of [...s.facts, ...s.asks]) if (!s.sentences[f.at - 1]) bad(at, `no sentence ${f.at}`)
    for (const c of s.asks) if (c.wrong.length !== 2) bad(at, `two other answers wanted: ${c.ask}`)
    if (u.model.length < 5 || u.speak.length !== 5 || u.tasks.length !== 2) bad(at, 'the speaking day is not a sample, 5 questions, 2 tasks')
    for (const [ru, uz] of [...s.sentences, ...u.model, ...x.examples, ...u.speak.map(q => [q.ask, q.uz] as const)]) {
      marked(at, ru)
      uzbek(at, uz)
    }
    for (const q of u.speak) if (RU.test(q.start) && !q.start.includes('…')) bad(at, `a beginning without an end: ${q.start}`)
  }
}
if (process.argv.includes('--stress')) for (const w of ways.values()) if (w.size > 1) console.log([...w].join(' / '))

for (const course of COURSES) {
  const file = JSON.parse(readFileSync(`courses/${course.file}.json`, 'utf8')) as ReturnType<typeof build>
  const { words } = file
  const pool = words.map((w, i) => ({ ...w, id: i + 1 })) as unknown as Word[]
  const all = JSON.stringify(file).replace(/\\[nrt]/g, ' ')
  // A letter of the other alphabet inside a word looks right and is wrong.
  const mixed = all.match(/(?=\p{L}*\p{Script=Latin})(?=\p{L}*\p{Script=Cyrillic})\p{L}+/gu)
  if (mixed) bad(course.file, `two alphabets in one word: ${[...new Set(mixed)].join(', ')}`)
  const mark = all.match(/.{12}[а-яё]'.{4}/i)
  if (mark) bad(course.file, `a stress mark was left as it is typed: ${mark}`)
  if (/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(all)) bad(course.file, 'an emoji')
  for (const w of words) {
    if (w.image && !existsSync(`public${w.image}`)) bad(w.key, 'its picture is not here')
    if (Object.values(w.forms).some(f => f.length > 60) || Object.values(w.example).some(f => f.length > 200)) bad(w.key, 'too long')
    const x: WordContext = { lang: 'ru', own: 'ru', pool }
    const [meet] = makeRounds({ id: 1, spec: { type: 'words', words: [w.key, words[w === words[0] ? 1 : 0]!.key], games: ['choose'] } }, 2, Math.random, x, { fresh: true })
    if (meet?.game !== 'meet' || meet.cards[0]!.meaning !== w.forms.uz) bad(w.key, 'its card does not give the meaning in Uzbek')
  }

  const several = (qs: unknown[], where: string, mock = false) => {
    (qs as Q[]).forEach((q, i) => {
      asked++
      const why = questionProblem(q.type as never, q.content as never, q.answer as never) ?? (mock ? mockQuestionProblem(q.type as never) : null)
      if (why) bad(`${where} #${i + 1}`, `${why} ${q.content.uz.stem}`)
      for (const lg of LANGS) {
        const c = q.content[lg]
        if (/undefined|null|\[object/.test(JSON.stringify(c))) bad(where, `a hole: ${c.stem}`)
        if (c.options && new Set(c.options).size !== c.options.length) bad(where, `the same option twice: ${c.options}`)
        if (c.items && new Set(c.items).size !== c.items.length) bad(where, `the same thing twice: ${c.items}`)
        if (oddBold(c.stem) || oddBold(c.solution)) bad(where, `a star is missing: ${c.stem}`)
      }
    })
    const ids = (qs as Q[]).map(q => JSON.stringify([q.content.uz.stem, q.content.uz.options?.[LET.indexOf(q.answer.value as string)], q.content.uz.items]))
    ids.forEach((id, i) => ids.indexOf(id) !== i && bad(where, `asked twice: ${id}`))
  }
  for (const u of file.units) {
    const where = `${course.file} / ${u.title.en}`
    if (!u.image || !existsSync(`public${u.image}`)) bad(where, 'the unit needs a picture that is here')
    for (const s of u.steps) {
      for (const x of s.exercises as { game: GameSpec | null, questions: unknown[] }[]) {
        several(x.questions, `${where} / ${s.title.en}`)
        if (!x.game) continue
        for (const mine of LANGS) {
          for (let seed = 1; seed <= 6; seed++) {
            const r = rng(seed * 7919)
            for (const q of makeRounds({ id: 1, spec: x.game }, 7, () => r.int(0, 999999) / 1e6, { lang: 'ru', own: mine, pool }, { fresh: true })) {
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
