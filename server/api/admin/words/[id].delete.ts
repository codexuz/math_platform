import { eq, sql } from 'drizzle-orm'

/** Deletes a word no level uses. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [word] = await db.select().from(schema.words).where(eq(schema.words.id, id))
  if (!word) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [used] = await db.select({ title: schema.lessons.title }).from(schema.lessons).where(sql`${schema.lessons.game}->'words' @> ${JSON.stringify([word.key])}::jsonb`).limit(1)
  if (used) throw createError({ statusCode: 409, statusMessage: `The level “${used.title.uz}” uses it.` })
  await db.delete(schema.words).where(eq(schema.words.id, id))
  return { ok: true }
})
