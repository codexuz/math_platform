import { and, eq } from 'drizzle-orm'

/** Deletes a child's profile with all its progress. */
export default defineEventHandler(async (event) => {
  const { id } = await requireAccount(event)
  const child = idParam(getRouterParam(event, 'id'))
  const [row] = await useDb().delete(schema.users).where(and(eq(schema.users.id, child), eq(schema.users.parentId, id))).returning({ id: schema.users.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { ok: true }
})
