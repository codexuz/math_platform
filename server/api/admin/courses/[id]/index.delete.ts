import { and, eq, sql } from 'drizzle-orm'

/**
 * Deletes a course with its lessons and students' progress in them. Questions written in it go too,
 * unless another lesson, a contest or an answer uses them; uploads stay in the media library.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  await useDb().transaction(async (tx) => {
    await tx.delete(schema.courses).where(eq(schema.courses.id, id))
    const [topic] = await tx.select({ id: schema.topics.id }).from(schema.topics).where(eq(schema.topics.slug, `course-${id}`))
    if (!topic) return
    const q = schema.questions.id
    await tx.delete(schema.questions).where(and(eq(schema.questions.topicId, topic.id), sql`not exists (select 1 from ${schema.answers} a where a.question_id = ${q})
      and not exists (select 1 from ${schema.lessons} l where ${q} = any(l.test_question_ids))
      and not exists (select 1 from ${schema.exercises} e where ${q} = any(e.question_ids))
      and not exists (select 1 from ${schema.plays} p where ${q} = any(p.question_ids))`))
    await tx.delete(schema.topics).where(and(eq(schema.topics.id, topic.id), sql`not exists (select 1 from ${schema.questions} x where x.topic_id = ${topic.id})`))
  })
  return { ok: true }
})
