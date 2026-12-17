import { eq, sql } from 'drizzle-orm'

/** Deletes an upload and its copies, unless a question still shows or plays it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [m] = await db.select().from(schema.media).where(eq(schema.media.id, id))
  if (!m) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const users = await db.select({ id: schema.questions.id }).from(schema.questions)
    .where(sql`${schema.questions.content}::text like ${`%/media/${m.key}%`}`).limit(5)
  if (users.length) throw createError({ statusCode: 409, statusMessage: `Used by question ${users.map(u => `#${u.id}`).join(', ')}. Remove it there first.` })
  const store = mediaStore()
  for (const f of ['original', ...Object.keys(m.variants)]) await store.remove(`${m.key}/${f}`)
  await db.delete(schema.media).where(eq(schema.media.id, id))
  forgetMedia(m.key)
  return { ok: true }
})
