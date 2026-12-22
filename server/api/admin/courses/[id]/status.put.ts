import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ status: z.enum(['draft', 'archived']) })

/** Takes a course back to a draft or puts it in the archive. Learners keep their progress for when it is published again. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [row] = await useDb().update(schema.courses).set(await readValid(event, Body)).where(eq(schema.courses.id, id)).returning({ id: schema.courses.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
