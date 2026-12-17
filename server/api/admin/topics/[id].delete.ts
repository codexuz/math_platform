import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [{ n } = { n: 0 }] = await db.select({ n: sql<number>`(select count(*) from questions where topic_id = ${id}) + (select count(*) from topics where parent_id = ${id})` }).from(sql`(select 1) x`)
  if (Number(n) > 0) throw createError({ statusCode: 409, statusMessage: 'Move its questions and subtopics first.' })
  await db.delete(schema.topics).where(eq(schema.topics.id, id))
  return { ok: true }
})
