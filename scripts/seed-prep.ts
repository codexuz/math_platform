/**
 * Fills a new database: the topic tree and a generated question bank for the specialised schools,
 * the starter courses with their words, and the first stories. Safe to run again: it only adds
 * what is missing.
 *   npm run db:seed
 */
import 'dotenv/config'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq, sql } from 'drizzle-orm'
import postgres from 'postgres'
import * as s from '../server/database/schema'
import type { Subject } from '../shared/utils/bank'
import { rng, type Rng } from './generators'
import { toContent, type L, type PrepQ } from './prep/common'
import { MATHS } from './prep/maths'
import { thinkingQuestions } from './prep/thinking'
import { PASSAGES, languageItems, passageQuestions } from './prep/english'
import { seedStories } from './prep/stories'
import { seedPath } from './prep/path'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')
const client = postgres(url, { max: 1 })
const db = drizzle(client, { schema: s })

const ALL = ['pm', 'ax', 'mu']
const lab = (uz: string, ru: string, en: string) => ({ uz, ru, en })
const ENGLISH_L = lab('Ingliz tili', 'Английский язык', 'English')
const TREE: { slug: string, name: L, subject: Subject, exams: string[], topics: { slug: string, name: L }[] }[] = [
  { slug: 'p-numbers', subject: 'maths', exams: ALL, name: lab('Raqamlar va sonlar', 'Числа и цифры', 'Numbers and digits'), topics: [
    { slug: 'p-place', name: lab('Xona birliklari va yaxlitlash', 'Разряды и округление', 'Place value and rounding') },
    { slug: 'p-divis', name: lab('Bo‘linish belgilari, EKUK', 'Делимость, НОК', 'Divisibility and LCM') },
    { slug: 'p-fractions', name: lab('Kasrlar', 'Дроби', 'Fractions') },
    { slug: 'p-roman', name: lab('Rim raqamlari', 'Римские цифры', 'Roman numerals') }
  ] },
  { slug: 'p-problems', subject: 'maths', exams: ALL, name: lab('Masalalar yechish', 'Текстовые задачи', 'Word problems'), topics: [
    { slug: 'p-motion', name: lab('Harakatga doir masalalar', 'Задачи на движение', 'Speed, distance and time') },
    { slug: 'p-money', name: lab('Pul va foizlar', 'Деньги и проценты', 'Money and percentages') },
    { slug: 'p-sharing', name: lab('Teng bo‘lish va qoldiq', 'Деление с остатком', 'Sharing and remainders') },
    { slug: 'p-age', name: lab('Yoshga doir masalalar', 'Задачи на возраст', 'Age problems') }
  ] },
  { slug: 'p-geometry', subject: 'maths', exams: ALL, name: lab('Geometriya', 'Геометрия', 'Geometry'), topics: [
    { slug: 'p-area', name: lab('Perimetr va yuza', 'Периметр и площадь', 'Perimeter and area') },
    { slug: 'p-angles', name: lab('Burchaklar va soat', 'Углы и часы', 'Angles and clocks') },
    { slug: 'p-counting', name: lab('Shakllarni sanash', 'Подсчёт фигур', 'Counting shapes') },
    { slug: 'p-cubes', name: lab('Kublar', 'Кубики', 'Cubes') }
  ] },
  { slug: 'p-data', subject: 'maths', exams: ALL, name: lab('Ma’lumotlar bilan ishlash', 'Работа с данными', 'Working with data'), topics: [
    { slug: 'p-charts', name: lab('Diagrammalar va o‘rtacha', 'Диаграммы и среднее', 'Charts and averages') },
    { slug: 'p-time', name: lab('Vaqt va kalendar', 'Время и календарь', 'Time and calendars') }
  ] },
  { slug: 'p-logic', subject: 'maths', exams: ALL, name: lab('Mantiqiy fikrlash', 'Логика', 'Logical thinking'), topics: [
    { slug: 'p-patterns', name: lab('Qonuniyatlar', 'Закономерности', 'Patterns and sequences') },
    { slug: 'p-trees', name: lab('Shartli sxemalar', 'Схемы с условиями', 'Decision charts') },
    { slug: 'p-balance', name: lab('Tarozi masalalari', 'Задачи на весы', 'Balance puzzles') },
    { slug: 'p-magic', name: lab('Sehrli kvadratlar', 'Магические квадраты', 'Magic squares') }
  ] },
  { slug: 'p-thinking', subject: 'thinking', exams: ['pm'], name: lab('Tanqidiy fikrlash', 'Критическое мышление', 'Critical thinking'), topics: [
    { slug: 'p-support', name: lab('Fikrni qo‘llab-quvvatlash', 'Поддержать мнение', 'Supporting a view') },
    { slug: 'p-weaken', name: lab('Fikrni zaiflashtirish', 'Ослабить мнение', 'Weakening a view') }
  ] },
  { slug: 'p-english', subject: 'english', exams: ALL, name: ENGLISH_L, topics: [
    { slug: 'p-grammar', name: lab('Grammatika', 'Грамматика', 'Grammar') },
    { slug: 'p-vocab', name: lab('Lug‘at', 'Лексика', 'Vocabulary') },
    { slug: 'p-reading', name: lab('O‘qib tushunish', 'Чтение', 'Reading') }
  ] }
]

/** A generated question as a row: every language for maths and thinking, Uzbek only for English. */
function toRow(q: PrepQ, topicId: number, exams: string[]): typeof s.questions.$inferInsert {
  return { topicId, type: q.type, content: toContent(q), answer: q.answer, difficulty: Math.min(5, Math.max(1, q.difficulty)), exams, source: 'prep', status: 'published' }
}

function mathsSet(r: Rng, count: number, multi: number, seen: Set<string>) {
  const out: PrepQ[] = []
  const gens = r.shuffle(MATHS)
  const multiGens = gens.filter(g => g.key === 'divisors' || g.key === 'weights')
  const take = (g: typeof MATHS[number]) => {
    for (let k = 0; k < 40; k++) {
      const q = g.make(r)
      const key = q.stem.uz + JSON.stringify(q.answer) + (typeof q.figure === 'string' ? q.figure.length : '')
      if (!seen.has(key)) {
        seen.add(key)
        return q
      }
    }
    return null
  }
  for (let i = 0; i < multi; i++) {
    const q = take(multiGens[i % multiGens.length]!)
    if (q) out.push(q)
  }
  const singles = gens.filter(g => g.key !== 'divisors' && g.key !== 'weights')
  for (let i = 0; out.length < count; i++) {
    const q = take(singles[i % singles.length]!)
    if (q) out.push(q)
  }
  // Easier first.
  return out.sort((a, b) => a.difficulty - b.difficulty)
}

async function main() {
  const topicId = new Map<string, number>()
  for (const [i, strand] of TREE.entries()) {
    await db.insert(s.topics).values({ slug: strand.slug, name: strand.name, position: 100 + i, gradeFrom: 4, gradeTo: 8, exams: strand.exams, subject: strand.subject })
      .onConflictDoUpdate({ target: s.topics.slug, set: { name: strand.name, exams: strand.exams, subject: strand.subject } })
    const [row] = await db.select().from(s.topics).where(eq(s.topics.slug, strand.slug))
    topicId.set(strand.slug, row!.id)
    for (const [j, t] of strand.topics.entries()) {
      await db.insert(s.topics).values({ slug: t.slug, parentId: row!.id, name: t.name, position: j, gradeFrom: 4, gradeTo: 8, exams: strand.exams, subject: strand.subject })
        .onConflictDoUpdate({ target: s.topics.slug, set: { name: t.name, parentId: row!.id, exams: strand.exams, subject: strand.subject } })
      const [tr] = await db.select().from(s.topics).where(eq(s.topics.slug, t.slug))
      topicId.set(t.slug, tr!.id)
    }
  }
  console.log(`Topics: ${topicId.size}.`)
  await seedPath(db)
  const stories = await seedStories(db)
  if (stories) console.log(`Stories: ${stories}.`)

  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(s.questions).where(eq(s.questions.source, 'prep'))
  if (n > 0) {
    console.log(`School questions already there (${n}); nothing else to add.`)
    return
  }

  const made: PrepQ[] = []
  const seen = new Set<string>()
  const englishSeen = new Set<string>()
  const thinking = thinkingQuestions(rng(7))
  for (let v = 1; v <= 3; v++) {
    const r = rng(2026 + v * 101)
    // Eight claims, each asked twice: all "support" questions first, then all "weaken" ones,
    // so the same text never comes twice in a row.
    made.push(...[0, 1].flatMap(k => thinking.slice((v - 1) * 16, v * 16).filter((_, i) => i % 2 === k)))
    for (const [count, multi] of [[30, 2], [24, 2], [30, 4], [30, 4]] as const) made.push(...mathsSet(r, count, multi, seen))
    for (const i of [...[0, 1, 2, 3].map(k => (v - 1) * 4 + k), [1, 6, 11][v - 1]!, [2, 7, 8][v - 1]!]) made.push(...passageQuestions(r, i))
    made.push(...languageItems(r, 40, englishSeen))
  }
  // More practice for every maths topic and for English.
  const r = rng(99)
  const extra: PrepQ[] = []
  for (const g of MATHS) for (let i = 0; i < 6; i++) {
    const q = g.make(r)
    const key = q.stem.uz + JSON.stringify(q.answer) + (typeof q.figure === 'string' ? q.figure.length : '')
    if (!seen.has(key)) {
      seen.add(key)
      extra.push(q)
    }
  }
  extra.push(...languageItems(r, 40, englishSeen))
  made.push(...extra)

  const rows = made.map((q) => {
    const topic = topicId.get(q.topic)
    if (!topic) throw new Error(`No topic ${q.topic}`)
    return toRow(q, topic, q.topic === 'p-support' || q.topic === 'p-weaken' ? ['pm'] : ALL)
  })
  // All or nothing, so a run that stops half way starts again.
  await db.transaction(async (tx) => {
    for (let i = 0; i < rows.length; i += 100) await tx.insert(s.questions).values(rows.slice(i, i + 100))
  })
  console.log(`Added ${rows.length} school questions (${PASSAGES.length} reading texts).`)
}

main().then(() => client.end()).catch(async (e) => {
  console.error(e)
  await client.end()
  process.exit(1)
})
