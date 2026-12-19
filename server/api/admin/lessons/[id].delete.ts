import { eq } from 'drizzle-orm'

/** Deletes a lesson, its blocks and students' progress in it (uploads stay in the media library). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  await useDb().delete(schema.lessons).where(eq(schema.lessons.id, id))
  return { ok: true }
})
