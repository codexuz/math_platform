/**
 * Writes the course files in /courses, ready for Admin → Courses → Import:
 *   npx tsx scripts/courses/build.ts
 * Every question is made here from our own templates; nothing is copied from another site or book.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { MATHS_SKILLS, SKILL_GAMES } from '../../shared/utils/rounds'
import { l, LANGS, optText, rng, toFile, toQuestion, type L, type Maker, type Question, type Rng } from './kit'
import type { CoursePlan, GamePlan, PartPlan, UnitPlan } from './plan'
import { PREP } from './prep'
import { SCHOOL } from './school'

const SETTINGS = { tries: null, pass: 60, minutes: null, pick: null, shuffleQuestions: false, shuffleOptions: false, partial: true, answers: 'each', marking: 'teacher' }
const T = {
  practice: l('Mashqlar', 'Упражнения', 'Exercises'),
  practiceHow: l('Har bir javobdan keyin yechimni ko‘rasiz.', 'После каждого ответа вы увидите решение.', 'You will see the solution after every answer.'),
  game: l('O‘yin', 'Игра', 'Game'),
  test: l('Bo‘lim testi', 'Тест по разделу', 'Unit test')
}
const perLang = (f: (lg: typeof LANGS[number]) => string): L => l(f('uz'), f('ru'), f('en'))

/** What makes two questions the same for a pupil: the same words, options and drawing. */
const keyOf = (q: Question) => JSON.stringify([q.stem.uz, q.figure ?? '', (q.options ?? []).map(o => optText(o, 'uz')).sort(), q.items ?? '', q.type === 'number' || q.type === 'blanks' ? '' : q.answer])

/** Takes n questions from the makers in turn, none of them seen before in the course. */
function take(r: Rng, makers: Maker[], n: number, seen: Set<string>, typing: (i: number) => boolean, fit: (q: Question) => boolean = () => true): Question[] {
  const out: Question[] = []
  const dry = new Set<Maker>()
  for (let i = 0; out.length < n; i++) {
    const maker = makers[i % makers.length]!
    if (dry.has(maker)) {
      if (dry.size === new Set(makers).size) throw new Error(`Only ${out.length} of ${n} different questions`)
      continue
    }
    let found: Question | undefined
    for (let k = 0; k < 200 && !found; k++) {
      const q = toQuestion(r, maker(r), typing(out.length))
      if (fit(q) && !seen.has(keyOf(q))) found = q
    }
    if (!found) {
      dry.add(maker)
      continue
    }
    seen.add(keyOf(found))
    out.push(found)
  }
  return out
}
const easyFirst = (qs: Question[]) => qs.map((q, i) => ({ q, i })).sort((a, b) => a.q.difficulty - b.q.difficulty || a.i - b.i).map(x => x.q)

const gameOf = (g: GamePlan) => ({ type: 'maths', skill: g.skill, games: SKILL_GAMES[g.skill], ...(g.max ? { max: g.max } : {}), ...(g.tables ? { tables: g.tables } : {}), ...(g.dens ? { dens: g.dens } : {}) })
const empty = () => l('', '', '')

function unitFile(r: Rng, plan: CoursePlan, u: UnitPlan, seen: Set<string>) {
  const base = { premium: false, testMinutes: 15, minutes: null }
  const lessons = u.lessons.map(lesson => ({
    ...base, kind: 'lesson', title: lesson.title, summary: empty(),
    blocks: [{ kind: 'text', body: lesson.text }],
    exercises: [
      ...(lesson.game ? [{ form: 'game', title: T.game, instructions: empty(), game: gameOf(lesson.game), material: null, settings: { ...SETTINGS, pass: 0 }, questions: [] }] : []),
      // A choice now and then between typed answers.
      { form: 'quiz', title: T.practice, instructions: T.practiceHow, game: null, material: null, settings: SETTINGS, questions: easyFirst(take(r, lesson.tasks, plan.perLesson, seen, i => i % 3 !== 0)).map(toFile) }
    ]
  }))
  const makers = r.shuffle(u.lessons).flatMap((x, i, all) => all.map(y => y.tasks[i % y.tasks.length]!).slice(0, all.length))
  const minutes = Math.max(10, Math.round((plan.perTest * 1.75) / 5) * 5)
  const test = { ...base, kind: 'test', title: T.test, summary: empty(), testMinutes: minutes, blocks: [], exercises: [], testQuestions: easyFirst(take(r, makers, plan.perTest, seen, () => false)).map(toFile) }
  return { title: u.title, emoji: u.emoji, chestCoins: 20, steps: [...lessons, test] }
}

function partFile(r: Rng, plan: CoursePlan, part: PartPlan, first: number, seen: Set<string>) {
  const units = part.units.map(u => unitFile(r, plan, u, seen))
  // Mock tests go through every lesson of the part in turn, so none of the topics is missing for long.
  const lessons = part.units.flatMap(u => u.lessons)
  let at = 0
  const last = first + units.length - 1
  const several = plan.parts.length > 1
  const mocks = part.mocks.map((m) => {
    const makers = Array.from({ length: m.n }, () => {
      const lesson = lessons[(at * 7) % lessons.length] ?? lessons[0]!
      return lesson.tasks[Math.floor((at++ * 7) / lessons.length) % lesson.tasks.length]!
    })
    return { title: several ? perLang(lg => `${part.title[lg]}: ${m.title[lg]}`) : m.title, summary: l(`${first}–${last}-bo‘limlar bo‘yicha.`, `По разделам ${first}–${last}.`, `Covers units ${first}–${last}.`), minutes: m.minutes, premium: false, questions: easyFirst(take(r, makers, m.n, seen, () => false, q => q.type !== 'true_false')).map(toFile) }
  })
  return { units, mocks }
}

export function build(plan: CoursePlan) {
  const r = rng(plan.seed)
  const seen = new Set<string>()
  let first = 1
  const parts = plan.parts.map((part) => {
    const made = partFile(r, plan, part, first, seen)
    first += part.units.length
    return made
  })
  return {
    app: 'mathmee-course', version: 2,
    course: { subject: 'maths', emoji: plan.emoji, title: plan.title, description: plan.description, premium: false, sequential: !plan.free },
    words: [],
    levels: [{ ...plan.level, units: parts.flatMap(p => p.units), mocks: parts.flatMap(p => p.mocks) }]
  }
}
export const PLANS = [PREP, ...SCHOOL]

const tooLong = (s: L, max: number) => LANGS.some(lg => s[lg].length > max)
if (process.argv[1]?.endsWith('build.ts')) {
  mkdirSync('courses', { recursive: true })
  for (const plan of PLANS) {
    if (tooLong(plan.title, 120) || tooLong(plan.description, 500) || tooLong(plan.level.title, 60) || plan.parts.some(v => v.units.some(u => tooLong(u.title, 80)))) throw new Error(`A name is too long in ${plan.file}`)
    if (plan.parts.some(v => v.units.some(u => u.lessons.some(x => x.game && !MATHS_SKILLS.includes(x.game.skill))))) throw new Error('An unknown game skill')
    const data = build(plan)
    writeFileSync(`courses/${plan.file}.json`, `${JSON.stringify(data)}\n`)
    const steps = data.levels.flatMap(v => v.units.flatMap(u => u.steps))
    const count = { levels: data.levels.length, units: data.levels.flatMap(v => v.units).length, lessons: steps.filter(s => s.kind === 'lesson').length, tests: steps.filter(s => s.kind === 'test').length, mocks: data.levels.flatMap(v => v.mocks).length }
    const questions = JSON.stringify(data).split('"solution":').length - 1
    console.log(plan.file, count, 'questions', questions / 3, `${Math.round(JSON.stringify(data).length / 1024)} KB`)
  }
}
