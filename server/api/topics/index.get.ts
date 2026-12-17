import { and, asc, eq, sql } from 'drizzle-orm'

/** The topic tree with how many questions each topic has and the student's mastery. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lang = String(getQuery(event).lang || 'uz')
  const db = useDb()
  const exam = await userExam(user.id)
  const rows = await db.select({
    id: schema.topics.id,
    parentId: schema.topics.parentId,
    name: schema.topics.name,
    gradeFrom: schema.topics.gradeFrom,
    gradeTo: schema.topics.gradeTo,
    subject: schema.topics.subject,
    level: schema.mastery.level,
    seen: schema.mastery.seen,
    correct: schema.mastery.correct,
    count: sql<number>`(select count(*)::int from questions q where q.topic_id = ${schema.topics.id} and q.status = 'published')`
  }).from(schema.topics)
    .leftJoin(schema.mastery, and(eq(schema.mastery.topicId, schema.topics.id), eq(schema.mastery.userId, user.id)))
    .where(sql`${exam} = any(${schema.topics.exams})`)
    .orderBy(asc(schema.topics.position), asc(schema.topics.id))
  const strands = rows.filter(r => r.parentId === null)
  return strands.map((s) => {
    const children = rows.filter(r => r.parentId === s.id).map(r => ({
      id: r.id, name: pickLang(r.name, lang), grades: [r.gradeFrom, r.gradeTo], count: r.count,
      level: r.level ?? 0, seen: r.seen ?? 0, accuracy: r.seen ? Math.round(((r.correct ?? 0) / r.seen) * 100) : null
    }))
    const seen = children.filter(c => c.seen)
    return {
      id: s.id,
      name: pickLang(s.name, lang),
      subject: s.subject,
      count: children.reduce((n, c) => n + c.count, 0),
      level: seen.length ? seen.reduce((n, c) => n + c.level, 0) / children.length : 0,
      topics: children
    }
  })
})
