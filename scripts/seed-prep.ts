/**
 * Fills the database for the specialised-school track: the four exam formats (Presidential
 * schools screening and main exam, Al-Xorazmiy, Mirzo Ulug'bek), their topic tree, a generated
 * question bank and three full tests of each format. Safe to run again: it only adds what is missing.
 *   npm run db:seed
 */
import 'dotenv/config'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq, inArray, sql } from 'drizzle-orm'
import postgres from 'postgres'
import * as s from '../server/database/schema'
import type { Subject, TemplateSection, TemplateScale } from '../shared/utils/bank'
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
const MATHS_L = lab('Matematika', 'Математика', 'Mathematics')
const ENGLISH_L = lab('Ingliz tili', 'Английский язык', 'English')
/** Scores are a percentage of the marks, as the schools report them. */
const PERCENT: TemplateScale = { max: 100, pass: 0, bands: [] }

export const TEMPLATES: { key: string, name: L, timeMin: number, sections: TemplateSection[] }[] = [
  {
    key: 'pm-screen', timeMin: 60,
    name: lab('Prezident maktabi (Saralash bosqichi)', 'Президентская школа (отборочный этап)', 'Presidential school (screening stage)'),
    sections: [{ from: 1, to: 30, type: 'single', points: 1, label: MATHS_L, subject: 'maths' }]
  },
  {
    key: 'pm-main', timeMin: 130,
    name: lab('Prezident maktabi (Asosiy imtihon)', 'Президентская школа (основной экзамен)', 'Presidential school (main exam)'),
    sections: [
      { from: 1, to: 16, type: 'single', points: 1, label: lab('Tanqidiy fikrlash', 'Критическое мышление', 'Critical thinking'), subject: 'thinking' },
      { from: 17, to: 40, type: 'single', points: 1, label: lab('Muammolarni yechish', 'Решение задач', 'Problem solving'), subject: 'maths' },
      { from: 41, to: 80, type: 'single', points: 1, label: ENGLISH_L, subject: 'english' }
    ]
  },
  {
    key: 'ax', timeMin: 90,
    name: lab('Al-Xorazmiy hamda ixtisoslashtirilgan maktablar', 'Школы аль-Хорезми и специализированные школы', 'Al-Khwarizmi and specialised schools'),
    sections: [{ from: 1, to: 30, type: 'single', points: 1, label: MATHS_L, subject: 'maths' }, { from: 31, to: 45, type: 'single', points: 1, label: ENGLISH_L, subject: 'english' }]
  },
  {
    key: 'mu', timeMin: 90,
    name: lab('Mirzo Ulug‘bek maktabi', 'Школа Мирзо Улугбека', 'Mirzo Ulugbek school'),
    sections: [{ from: 1, to: 30, type: 'single', points: 1, label: MATHS_L, subject: 'maths' }, { from: 31, to: 45, type: 'single', points: 1, label: ENGLISH_L, subject: 'english' }]
  }
]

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
  // Easier first, as in the real papers.
  return out.sort((a, b) => a.difficulty - b.difficulty)
}

async function main() {
  for (const t of TEMPLATES) {
    await db.insert(s.examTemplates).values({ key: t.key, name: t.name, timeMin: t.timeMin, sections: t.sections, scale: PERCENT })
      .onConflictDoUpdate({ target: s.examTemplates.key, set: { name: t.name, timeMin: t.timeMin, sections: t.sections, scale: PERCENT } })
  }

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
  console.log(`Templates: ${TEMPLATES.length}, topics: ${topicId.size}.`)
  await seedPath(db)
  const stories = await seedStories(db)
  if (stories) console.log(`Stories: ${stories}.`)

  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(s.questions).where(eq(s.questions.source, 'prep'))
  const [{ t }] = await db.select({ t: sql<number>`count(*)::int` }).from(s.tests).where(inArray(s.tests.exam, TEMPLATES.map(x => x.key)))
  const fresh = process.argv.includes('--fresh')
  if (n > 0 && (fresh || t < TEMPLATES.length * 3)) {
    // An earlier run stopped half way, or --fresh: start the bank and its tests again.
    const old = await db.select({ id: s.tests.id }).from(s.tests).where(inArray(s.tests.exam, TEMPLATES.map(x => x.key)))
    if (old.length) await db.delete(s.attempts).where(inArray(s.attempts.testId, old.map(x => x.id)))
    await db.delete(s.tests).where(inArray(s.tests.exam, TEMPLATES.map(x => x.key)))
    await db.delete(s.questions).where(eq(s.questions.source, 'prep'))
  } else if (n > 0) {
    console.log(`School questions already there (${n}); nothing else to add.`)
    return
  }

  const insert = async (qs: PrepQ[]) => {
    const rows = qs.map(q => toRow(q, topicId.get(q.topic) ?? (() => { throw new Error(`No topic ${q.topic}`) })(), q.topic === 'p-support' || q.topic === 'p-weaken' ? ['pm'] : ALL))
    const ids: number[] = []
    for (let i = 0; i < rows.length; i += 100) ids.push(...(await db.insert(s.questions).values(rows.slice(i, i + 100)).returning({ id: s.questions.id })).map(x => x.id))
    return ids
  }

  const seen = new Set<string>()
  const englishSeen = new Set<string>()
  const thinking = thinkingQuestions(rng(7))
  let made = 0
  for (let v = 1; v <= 3; v++) {
    const r = rng(2026 + v * 101)
    const papers: { key: string, qs: PrepQ[] }[] = [
      { key: 'pm-screen', qs: mathsSet(r, 30, 2, seen) },
      {
        key: 'pm-main',
        qs: [
          // Eight claims, each asked twice: all "support" questions first, then all "weaken" ones,
          // so the same text never comes twice in a row.
          ...[0, 1].flatMap(k => thinking.slice((v - 1) * 16, v * 16).filter((_, i) => i % 2 === k)),
          ...mathsSet(r, 24, 2, seen),
          ...[0, 1, 2, 3].flatMap(k => passageQuestions(r, (v - 1) * 4 + k)),
          ...languageItems(r, 20, englishSeen)
        ]
      },
      { key: 'ax', qs: [...mathsSet(r, 30, 4, seen), ...passageQuestions(r, [1, 6, 11][v - 1]!), ...languageItems(r, 10, englishSeen)] },
      { key: 'mu', qs: [...mathsSet(r, 30, 4, seen), ...passageQuestions(r, [2, 7, 8][v - 1]!), ...languageItems(r, 10, englishSeen)] }
    ]
    for (const p of papers) {
      const ids = await insert(p.qs)
      made += ids.length
      const tpl = TEMPLATES.find(t => t.key === p.key)!
      if (ids.length !== Math.max(...tpl.sections.map(x => x.to))) throw new Error(`${p.key} v${v}: ${ids.length} questions`)
      await db.insert(s.tests).values({ exam: p.key, title: `Test ${v}`, kind: 'mock', questionIds: ids, status: 'published', position: v })
    }
  }
  // More practice for every maths topic and for English, outside the tests.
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
  made += (await insert(extra)).length
  console.log(`Added ${made} school questions and ${TEMPLATES.length * 3} tests (${PASSAGES.length} reading texts).`)
}

main().then(() => client.end()).catch(async (e) => {
  console.error(e)
  await client.end()
  process.exit(1)
})
