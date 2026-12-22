import { eq, sql } from 'drizzle-orm'

/** Deletes a word no lesson uses. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [word] = await db.select().from(schema.words).where(eq(schema.words.id, id))
  if (!word) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [used] = await db.select({ title: schema.lessons.title }).from(schema.exercises).innerJoin(schema.lessons, eq(schema.lessons.id, schema.exercises.lessonId)).where(sql`jsonb_path_exists(${schema.exercises.game}, '$.**.words[*] ? (@ == $k)', ${JSON.stringify({ k: word.key })}::jsonb)`).limit(1)
  const [shown] = await db.select({ title: schema.lessons.title }).from(schema.lessonBlocks).innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonBlocks.lessonId))
    .where(sql`${schema.lessonBlocks.data}->'words' ? ${word.key}`).limit(1)
  if (used ?? shown) throw createError({ statusCode: 409, statusMessage: `The lesson “${(used ?? shown)!.title.uz}” uses it.` })
  await db.delete(schema.words).where(eq(schema.words.id, id))
  return { ok: true }
})
