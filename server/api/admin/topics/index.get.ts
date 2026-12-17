import { asc, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return useDb().select({
    id: schema.topics.id, parentId: schema.topics.parentId, slug: schema.topics.slug, name: schema.topics.name,
    gradeFrom: schema.topics.gradeFrom, gradeTo: schema.topics.gradeTo, position: schema.topics.position,
    questions: sql<number>`(select count(*)::int from questions q where q.topic_id = ${schema.topics.id})`,
    published: sql<number>`(select count(*)::int from questions q where q.topic_id = ${schema.topics.id} and q.status = 'published')`
  }).from(schema.topics).orderBy(asc(schema.topics.position), asc(schema.topics.id))
})
