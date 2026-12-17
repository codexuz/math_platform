import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz'), page: z.coerce.number().int().min(1).default(1) })
const PAGE = 20

/** Questions the student got wrong and has not answered right since. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { lang, page } = queryValid(event, Query)
  const db = useDb()
  const where = and(eq(schema.mistakes.userId, user.id), isNull(schema.mistakes.resolvedAt))
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(schema.mistakes).where(where)
  const rows = await db.select({ m: schema.mistakes, q: schema.questions, topic: schema.topics.name })
    .from(schema.mistakes)
    .innerJoin(schema.questions, eq(schema.questions.id, schema.mistakes.questionId))
    .innerJoin(schema.topics, eq(schema.topics.id, schema.questions.topicId))
    .where(where).orderBy(desc(schema.mistakes.lastWrongAt)).limit(PAGE).offset((page - 1) * PAGE)
  return {
    total,
    page,
    pageSize: PAGE,
    items: rows.map(({ m, q, topic }) => {
      const text = pickLang(q.content, lang)
      return {
        question: toPublic(q, lang),
        topic: pickLang(topic, lang),
        wrong: m.wrong,
        lastWrongAt: m.lastWrongAt.toISOString(),
        answer: describeAnswer(q.answer, q.type, text),
        solution: text.solution ?? ''
      }
    })
  }
})
