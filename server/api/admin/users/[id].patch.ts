import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({ role: z.enum(['student', 'parent', 'teacher', 'admin']) })

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { role } = await readValid(event, Body)
  if (id === admin.id && role !== 'admin') throw createError({ statusCode: 400, statusMessage: 'You cannot remove your own admin role.' })
  await useDb().update(schema.users).set({ role }).where(eq(schema.users.id, id))
  return { ok: true }
})
