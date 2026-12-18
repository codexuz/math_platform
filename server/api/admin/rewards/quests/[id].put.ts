import { eq } from 'drizzle-orm'

/** Changes a daily task. Coins already taken today stay taken. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, QuestDefBody)
  const [row] = await useDb().update(schema.questDefs).set(body).where(eq(schema.questDefs.id, id)).returning({ id: schema.questDefs.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'No such task.' })
  return row
})
