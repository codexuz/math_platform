import { and, eq } from 'drizzle-orm'

/** Changes a child's nickname, animal or grade. */
export default defineEventHandler(async (event) => {
  const { id } = await requireAccount(event)
  const child = idParam(getRouterParam(event, 'id'))
  const { name, avatar, grade } = await readValid(event, ChildBody.partial())
  const [row] = await useDb().update(schema.users).set({ name, avatar, grade })
    .where(and(eq(schema.users.id, child), eq(schema.users.parentId, id))).returning({ id: schema.users.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { ok: true }
})
