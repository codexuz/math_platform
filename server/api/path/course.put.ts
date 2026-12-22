import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ courseId: z.number().int().positive(), levelId: z.number().int().positive().optional() })

/** Opens another course on the path, or another level of it. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { courseId, levelId } = await readValid(event, Body)
  if (!(await openCourses(await learner(id))).some(c => c.id === courseId)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (levelId) {
    const [level] = await useDb().select({ id: schema.courseLevels.id }).from(schema.courseLevels).where(and(eq(schema.courseLevels.id, levelId), eq(schema.courseLevels.courseId, courseId)))
    if (!level) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }
  await useDb().update(schema.users).set({ courseId, levelId: levelId ?? null }).where(eq(schema.users.id, id))
  return { ok: true }
})
