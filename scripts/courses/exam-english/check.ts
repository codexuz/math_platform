/**
 * Checks the English course for the Presidential school exam:
 *   npx tsx scripts/courses/exam-english/check.ts          (--read prints every question to be read by eye)
 * The outline (answers, words quoted from the texts, rules), the import rules, the alphabets, and the sorting games.
 */
import { existsSync, readFileSync } from 'node:fs'
import { questionProblem } from '../../../shared/utils/bank'
import { mockQuestionProblem } from '../../../shared/utils/mocks'
import { isRight, makeRounds, type GameSpec } from '../../../shared/utils/rounds'
import { solve } from '../kids/solve'
import { LANGS, LET, rng } from '../kit'
import { build, FILE, gapSentence } from './build'
import { mocks, RULES, units, type Item } from './plan'

let problems = 0
const bad = (where: string, what: string) => {
  if (++problems <= 60) console.log(`${where}: ${what}`)
}
const lists = [
  ...units.flatMap(u => [...u.lessons.map(x => ({ where: `${u.title.en} / ${x.title.en}`, items: x.items, most: 12 })), { where: `${u.title.en} / test`, items: u.test, most: 12 }]),
  ...mocks.map(m => ({ where: m.title.en, items: m.items, most: 40 }))
]

// The outline.
const used = new Set<string>()
const asked = new Map<string, string>()
const tell = { all: 0, longest: 0 }
for (const { where, items, most } of lists) {
  if (items.length < 8 || items.length > most) bad(where, `${items.length} questions`)
  const texts = new Map(items.filter(i => i.text && i.kind !== 'n').map(i => [i.text!, items.filter(x => x.text === i.text)]))
  for (const [t, about] of texts) {
    const gaps = about.filter(i => i.kind === 'g').length
    if ((t.passage.match(/\(\d\)/g) ?? []).join('') !== Array.from({ length: gaps }, (_, k) => `(${k + 1})`).join('')) bad(where, `the gaps of ${t.title} do not match its answers`)
    if (t.names.length && !t.names.every(n => t.passage.includes(`**${n}`) && about.some(i => i.right === n))) bad(where, `the people of ${t.title}`)
    // In a test the questions about one text stand together.
    const at = about.map(i => items.indexOf(i))
    if (at.some((v, k) => k && v !== at[k - 1]! + 1)) bad(where, `the questions about ${t.title} are apart`)
  }
  for (const i of items) {
    const what = i.kind === 'g' ? gapSentence(i.text!.passage, i.gap!) : i.ask || i.right
    if (i.rule) used.add(i.rule)
    if (i.kind === '?' && i.ask.split('____').length !== 2) bad(where, `one gap wanted: ${i.ask}`)
    if (i.kind === '~') {
      const words = i.right.split(' ')
      if (words.length < 3 || words.length > 8 || new Set(words).size !== words.length) bad(where, `not to be put in order: ${i.right}`)
      continue
    }
    if (i.kind === 't') {
      if (!'TF'.includes(i.right)) bad(where, `true or false? ${i.ask}`)
    } else {
      const count = i.kind === 'q' && i.text!.passage.length > 900 ? [3] : i.kind === 'q' ? [2, 3] : [2]
      if (!count.includes(i.wrong.length)) bad(where, `${i.wrong.length} other answers: ${what}`)
      const all = [i.right, ...i.wrong]
      if (new Set(all.map(x => x.toLowerCase().trim())).size !== all.length || all.some(x => !x)) bad(where, `the same answer twice: ${what}`)
      if ('qn'.includes(i.kind)) {
        tell.all++
        if (i.wrong.every(w => w.length < i.right.length)) tell.longest++
      }
    }
    if ('qtmn'.includes(i.kind) && (!i.quote || !i.text!.passage.includes(i.quote))) bad(where, `not in the text: ${i.quote || what}`)
    if (i.kind === 'm') {
      const part = i.text!.passage.split('\n\n').find(p => p.startsWith(`**${i.right}`))
      if (!part?.includes(i.quote)) bad(where, `${i.right} does not say: ${i.quote}`)
    }
    const id = `${what} ${i.text?.passage ?? ''}`
    if (asked.has(id)) bad(where, `asked before in ${asked.get(id)}: ${what}`)
    asked.set(id, where)
  }
}
for (const id of RULES.keys()) if (!used.has(id)) bad('rules', `${id} explains nothing`)

// The file.
const text = readFileSync(`courses/${FILE}.json`, 'utf8')
if (text !== `${JSON.stringify(build())}\n`) bad(FILE, 'the file is not what the outline gives: run build.ts')
const plain = text.replace(/\\[nrt]/g, ' ')
const mixed = plain.match(/(?=\p{L}*\p{Script=Latin})(?=\p{L}*\p{Script=Cyrillic})\p{L}+/gu)
if (mixed) bad(FILE, `two alphabets in one word: ${[...new Set(mixed)].join(', ')}`)
if (/\p{Extended_Pictographic}/u.test(plain)) bad(FILE, 'an emoji')
if (/'/.test(plain)) bad(FILE, `a straight apostrophe: ${/.{20}'.{20}/.exec(plain)?.[0]}`)
const file = JSON.parse(text) as ReturnType<typeof build>
const places = new Map<string, number>()
let n = 0
let rounds = 0
const question = (q: ReturnType<typeof build>['mocks'][0]['questions'][0], where: string, mock: boolean) => {
  n++
  const content = q.content as unknown as Record<typeof LANGS[number], { stem: string, options?: string[], solution: string, passage?: string }>
  const why = questionProblem(q.type, content, q.answer) ?? (mock ? mockQuestionProblem(q.type) : null)
  if (why) bad(where, `${why} ${content.uz.stem}`)
  for (const lg of LANGS) {
    if (/undefined|null|\[object|\*\*\*/.test(JSON.stringify(content[lg]))) bad(where, `a hole: ${content[lg].solution}`)
    if ((content[lg].stem.split('**').length + content[lg].solution.split('**').length) % 2) bad(where, `bold is not closed: ${content[lg].solution}`)
    if (lg !== 'ru' && /[а-яё]/i.test(JSON.stringify(content[lg]))) bad(where, `Cyrillic: ${content[lg].stem}`)
    if (lg === 'ru' && q.type !== 'order' && !/[а-яё]/i.test(content.ru.solution)) bad(where, `no Russian: ${content.ru.solution}`)
  }
  if (q.type === 'single') places.set(String(q.answer.value), (places.get(String(q.answer.value)) ?? 0) + 1)
}
for (const u of file.units) {
  if (!existsSync(`public${u.image}`)) bad(u.title.en, 'no picture')
  for (const s of u.steps) {
    const where = `${u.title.en} / ${s.title.en}`
    for (const x of s.exercises) {
      x.questions.forEach((q, i) => question(q, `${where} #${i + 1}`, false))
      if (!x.game) continue
      if (x.game.groups.length < 2 || x.game.groups.some(g => g.items.length < 2)) bad(where, 'a group needs two things, and there must be two groups')
      for (const own of LANGS) {
        for (let seed = 1; seed <= 20; seed++) {
          const r = rng(seed * 7919)
          for (const q of makeRounds({ id: 1, spec: x.game as unknown as GameSpec }, 7, () => r.int(0, 999999) / 1e6, { lang: 'en', own, pool: [] }, { fresh: true })) {
            rounds++
            const move = solve(q)
            if (move === undefined || !isRight(q, move)) bad(where, `cannot be won: ${JSON.stringify(q).slice(0, 200)}`)
          }
        }
      }
    }
    if ('testQuestions' in s) s.testQuestions.forEach((q, i) => question(q, `${where} #${i + 1}`, false))
  }
}
for (const m of file.mocks) m.questions.forEach((q, i) => question(q, `${m.title.en} #${i + 1}`, true))

if (process.argv.includes('--read')) {
  const show = (i: Item) => `${i.kind} ${i.kind === 'n' ? `[${i.text!.passage}] ` : ''}${i.kind === 'g' ? gapSentence(i.text!.passage, i.gap!) : i.ask} => ${i.right} (${i.wrong.join(' / ')})`
  for (const x of lists) console.log(`\n## ${x.where}\n${x.items.map(show).join('\n')}`)
}
console.log(`${n} questions, ${rounds} game rounds, right answers at`, Object.fromEntries([...places].sort((a, b) => LET.indexOf(a[0]) - LET.indexOf(b[0]))), `the right answer is the longest in ${tell.longest} of ${tell.all}, ${problems} problems`)
process.exit(problems ? 1 : 0)
