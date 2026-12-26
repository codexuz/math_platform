import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ courseId: z.number().int().positive() })

/** Opens another course on the path. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { courseId } = await readValid(event, Body)
  if (!(await openCourses()).some(c => c.id === courseId)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  await useDb().update(schema.users).set({ courseId }).where(eq(schema.users.id, id))
  return { ok: true }
})
