import { eq, sql } from 'drizzle-orm'

/** Deletes a question nobody has answered and no lesson uses; otherwise asks to unpublish it instead. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [{ used } = { used: 0 }] = await db.select({ used: sql<number>`(select count(*) from answers where question_id = ${id}) + (select count(*) from lessons where ${id} = any(test_question_ids)) + (select count(*) from exercises where ${id} = any(question_ids))` }).from(sql`(select 1) x`)
  if (Number(used) > 0) throw createError({ statusCode: 409, statusMessage: 'This question is in a lesson or has answers. Take it out of the lesson, or set it to draft.' })
  await db.delete(schema.questions).where(eq(schema.questions.id, id))
  return { ok: true }
})
