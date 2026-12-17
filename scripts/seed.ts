/**
 * Fills an empty database with the Milliy sertifikat template, the topic tree, a sample question
 * bank and three full mock tests. Safe to run again: it only adds what is missing.
 *   npm run db:seed
 */
import 'dotenv/config'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq, sql } from 'drizzle-orm'
import postgres from 'postgres'
import * as s from '../server/database/schema'
import type { AnswerKey } from '../shared/utils/math-check'
import type { QuestionContent, QuestionType, TemplateSection, TemplateScale } from '../shared/utils/bank'
import { GENERATORS, TOPIC_TREE, rng, type Task, type L } from './generators'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')
const client = postgres(url, { max: 1 })
const db = drizzle(client, { schema: s })

const LANGS = ['uz', 'ru', 'en'] as const
const LET = ['A', 'B', 'C', 'D']

export const MS_SECTIONS: TemplateSection[] = [
  { from: 1, to: 32, type: 'single', points: 1, label: { uz: 'Test (A–D)', ru: 'Тест (A–D)', en: 'Multiple choice (A–D)' } },
  { from: 33, to: 35, type: 'matching', points: 2, label: { uz: 'Moslashtirish', ru: 'Соответствие', en: 'Matching' } },
  { from: 36, to: 45, type: 'two_part', points: 3, label: { uz: 'Yozma javob (a, b)', ru: 'Письменный ответ (a, b)', en: 'Written answers (a, b)' } }
]
export const MS_SCALE: TemplateScale = {
  max: 75,
  pass: 46,
  bands: [{ label: 'A+', min: 70 }, { label: 'A', min: 65 }, { label: 'B+', min: 60 }, { label: 'B', min: 55 }, { label: 'C+', min: 50 }, { label: 'C', min: 46 }]
}

type NewQuestion = typeof s.questions.$inferInsert

function byLang(f: (lang: typeof LANGS[number]) => QuestionContent['uz']): QuestionContent {
  return { uz: f('uz'), ru: f('ru'), en: f('en') }
}

const PART_STEM: L = { uz: 'Ikkala topshiriqni bajaring.', ru: 'Выполните оба задания.', en: 'Answer both parts.' }
const MATCH_STEM: L = { uz: 'Har bir topshiriqqa mos javobni tanlang.', ru: 'Сопоставьте каждое задание с ответом.', en: 'Match each task with its answer.' }

/** Three different wrong options, none equal to the answer. */
function wrongOptions(t: Task): string[] {
  const w = [...new Set(t.wrong)].filter(x => x !== t.shown)
  const v = Number(t.value)
  const deg = t.shown.includes('^\\circ')
  for (let k = 1; w.length < 3; k = k > 0 ? -k : -k + 1) {
    const c = Number.isFinite(v) ? `$${v + k}${deg ? '^\\circ' : ''}$` : `$${Math.abs(k) + 1}$`
    if (c !== t.shown && !w.includes(c)) w.push(c)
  }
  return w.slice(0, 3)
}

function main() {
  return (async () => {
    // Exam template
    await db.insert(s.examTemplates).values({
      key: 'ms', name: { uz: 'Milliy sertifikat — Matematika', ru: 'Национальный сертификат — Математика', en: 'National Certificate — Mathematics' },
      timeMin: 150, sections: MS_SECTIONS, scale: MS_SCALE
    }).onConflictDoNothing()

    // Topics
    const topicId = new Map<string, number>()
    for (const [i, strand] of TOPIC_TREE.entries()) {
      await db.insert(s.topics).values({ slug: strand.slug, name: strand.name, position: i, gradeFrom: 5, gradeTo: 11 }).onConflictDoNothing()
      const [row] = await db.select().from(s.topics).where(eq(s.topics.slug, strand.slug))
      topicId.set(strand.slug, row!.id)
      for (const [j, t] of strand.topics.entries()) {
        await db.insert(s.topics).values({ slug: t.slug, parentId: row!.id, name: t.name, position: j, gradeFrom: t.grades[0], gradeTo: t.grades[1] }).onConflictDoNothing()
        const [tr] = await db.select().from(s.topics).where(eq(s.topics.slug, t.slug))
        topicId.set(t.slug, tr!.id)
      }
    }

    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(s.questions).where(eq(s.questions.source, 'sample'))
    if (n > 0) {
      console.log(`Sample questions already there (${n}); nothing else to add.`)
      return
    }

    // Questions
    const rows: NewQuestion[] = []
    GENERATORS.forEach((g, gi) => {
      const r = rng(1000 + gi * 97)
      const tid = topicId.get(g.topic)
      if (!tid) throw new Error(`No topic ${g.topic}`)
      const make = () => g.make(r)
      const base = { topicId: tid, source: 'sample', status: 'published' as const, exams: ['ms'] }

      const seen = new Set<string>()
      const fresh = (): Task => {
        for (let k = 0; k < 30; k++) {
          const t = make()
          if (!seen.has(t.stem.uz)) {
            seen.add(t.stem.uz)
            return t
          }
        }
        return make()
      }

      for (let i = 0; i < 10; i++) {
        const t = fresh()
        const opts = r.shuffle([t.shown, ...wrongOptions(t)])
        const correct = LET[opts.indexOf(t.shown)]!
        rows.push({ ...base, type: 'single', difficulty: Math.min(5, g.difficulty + (i % 3 === 2 ? 1 : 0)), content: byLang(l => ({ stem: t.stem[l], options: opts, solution: t.solution[l] })), answer: { kind: 'choice', value: correct } })
      }
      for (let i = 0; i < 3; i++) {
        const t = fresh()
        rows.push({ ...base, type: t.kind === 'expression' ? 'expression' : 'number', difficulty: g.difficulty + 1, content: byLang(l => ({ stem: t.stem[l], solution: t.solution[l] })), answer: { kind: t.kind, value: t.value } as AnswerKey })
      }
      for (let i = 0; i < 2; i++) {
        const a = fresh(), b = fresh()
        rows.push({
          ...base, type: 'two_part', difficulty: Math.min(5, g.difficulty + 1),
          content: byLang(l => ({ stem: PART_STEM[l], parts: [{ key: 'a', label: a.stem[l] }, { key: 'b', label: b.stem[l] }], solution: `**a)** ${a.solution[l]}\n\n**b)** ${b.solution[l]}` })),
          answer: { kind: 'parts', value: { a: { kind: a.kind, value: a.value }, b: { kind: b.kind, value: b.value } } as Record<string, AnswerKey> }
        })
      }
      {
        // Three tasks with different answers, and one extra answer that fits none.
        const tasks: Task[] = []
        for (let k = 0; k < 40 && tasks.length < 3; k++) {
          const t = fresh()
          if (!tasks.some(x => x.shown === t.shown)) tasks.push(t)
        }
        const extra = wrongOptions(tasks[0]!).find(w => !tasks.some(x => x.shown === w)) ?? '$0$'
        const right = r.shuffle([...tasks.map(t => t.shown), extra])
        const value = Object.fromEntries(tasks.map((t, i) => [String(i + 1), { kind: 'choice', value: LET[right.indexOf(t.shown)]! }])) as Record<string, AnswerKey>
        rows.push({
          ...base, type: 'matching', difficulty: 3,
          content: byLang(l => ({ stem: MATCH_STEM[l], left: tasks.map(t => t.stem[l]), right, solution: tasks.map((t, i) => `**${i + 1})** ${t.solution[l]}`).join('\n\n') })),
          answer: { kind: 'parts', value }
        })
      }
    })

    const inserted: { id: number, type: QuestionType, difficulty: number, topicId: number }[] = []
    for (let i = 0; i < rows.length; i += 100) {
      inserted.push(...await db.insert(s.questions).values(rows.slice(i, i + 100)).returning({ id: s.questions.id, type: s.questions.type, difficulty: s.questions.difficulty, topicId: s.questions.topicId }))
    }
    console.log(`Added ${inserted.length} sample questions.`)

    // Three mocks in the official order: 32 choices (easier first), 3 matching, 10 two-part.
    const r = rng(42)
    const used = new Set<number>()
    const take = (type: QuestionType, count: number) => {
      const pool = r.shuffle(inserted.filter(q => q.type === type && !used.has(q.id)))
      const out: typeof pool = []
      const topicsSeen = new Map<number, number>()
      // Spread across topics: at most two from one topic while others remain.
      for (const round of [1, 2, 99]) {
        for (const q of pool) {
          if (out.length >= count) break
          if (out.includes(q) || (topicsSeen.get(q.topicId) ?? 0) >= round) continue
          out.push(q)
          topicsSeen.set(q.topicId, (topicsSeen.get(q.topicId) ?? 0) + 1)
        }
      }
      out.forEach(q => used.add(q.id))
      return out.sort((a, b) => a.difficulty - b.difficulty).map(q => q.id)
    }
    for (let v = 1; v <= 3; v++) {
      const ids = [...take('single', 32), ...take('matching', 3), ...take('two_part', 10)]
      await db.insert(s.tests).values({ exam: 'ms', title: `Variant ${v}`, kind: 'mock', questionIds: ids, status: 'published', position: v })
    }
    console.log('Added 3 mock tests.')
  })()
}

main().then(() => client.end()).catch(async (e) => {
  console.error(e)
  await client.end()
  process.exit(1)
})
