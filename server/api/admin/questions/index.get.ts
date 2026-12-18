import { and, desc, eq, ilike, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'
import { QUESTION_TYPES, type QuestionType } from '#shared/utils/bank'

const Query = z.object({
  q: z.string().max(100).optional(),
  topic: z.coerce.number().int().positive().optional(),
  type: z.enum(QUESTION_TYPES as [QuestionType, ...QuestionType[]]).optional(),
  status: z.enum(['draft', 'published']).optional(),
  difficulty: z.coerce.number().int().min(1).max(5).optional(),
  subject: z.enum(['maths', 'thinking', 'english']).optional(),
  ids: z.string().max(2000).optional(),
  /** Only questions students have reported and nobody has resolved yet. */
  reported: z.enum(['1']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(5).max(100).default(20)
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const f = queryValid(event, Query)
  const db = useDb()
  const where = []
  if (f.topic) where.push(inArray(schema.questions.topicId, await topicFamily(f.topic)))
  if (f.type) where.push(eq(schema.questions.type, f.type))
  if (f.status) where.push(eq(schema.questions.status, f.status))
  if (f.difficulty) where.push(eq(schema.questions.difficulty, f.difficulty))
  if (f.subject) where.push(eq(schema.topics.subject, f.subject))
  if (f.ids) where.push(inArray(schema.questions.id, f.ids.split(',').map(Number).filter(n => n > 0).slice(0, 200)))
  const openReports = sql<number>`(select count(*)::int from ${schema.questionReports} r where r.question_id = ${schema.questions.id} and not r.resolved)`
  if (f.reported) where.push(sql`${openReports} > 0`)
  if (f.q) {
    const n = Number(f.q.replace('#', ''))
    where.push(Number.isInteger(n) && n > 0 ? eq(schema.questions.id, n) : ilike(sql`${schema.questions.content}->'uz'->>'stem'`, `%${f.q.replace(/[%_]/g, '\\$&')}%`))
  }
  const w = where.length ? and(...where) : undefined
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(schema.questions).innerJoin(schema.topics, eq(schema.topics.id, schema.questions.topicId)).where(w)
  const rows = await db.select({
    id: schema.questions.id, type: schema.questions.type, difficulty: schema.questions.difficulty, status: schema.questions.status,
    stem: sql<string>`${schema.questions.content}->'uz'->>'stem'`, topicId: schema.questions.topicId, topic: schema.topics.name, subject: schema.topics.subject,
    langs: sql<string[]>`array_remove(array[case when ${schema.questions.content} ? 'ru' then 'ru' end, case when ${schema.questions.content} ? 'en' then 'en' end], null)`,
    updatedAt: schema.questions.updatedAt,
    reports: openReports
  }).from(schema.questions).innerJoin(schema.topics, eq(schema.topics.id, schema.questions.topicId))
    .where(w).orderBy(desc(schema.questions.updatedAt), desc(schema.questions.id))
    .limit(f.pageSize).offset((f.page - 1) * f.pageSize)
  return { total, page: f.page, pageSize: f.pageSize, items: rows.map(r => ({ ...r, topic: r.topic.uz, updatedAt: r.updatedAt.toISOString() })) }
})
