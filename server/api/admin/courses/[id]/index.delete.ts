import { eq } from 'drizzle-orm'

/** Deletes a course with its lessons and students' progress in them (uploads stay in the media library). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  await useDb().delete(schema.courses).where(eq(schema.courses.id, id))
  return { ok: true }
})
