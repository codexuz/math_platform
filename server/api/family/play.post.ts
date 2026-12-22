import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ id: z.number().int().positive() })

/** Switches who the website plays as: the account or one of its children. The app sends X-Profile instead. */
export default defineEventHandler(async (event) => {
  const account = await requireAccount(event)
  const { id } = await readValid(event, Body)
  if (id !== account.id) {
    const [child] = await useDb().select({ id: schema.users.id }).from(schema.users).where(and(eq(schema.users.id, id), eq(schema.users.parentId, account.id)))
    if (!child) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }
  await playAs(event, id)
  return { ok: true }
})
