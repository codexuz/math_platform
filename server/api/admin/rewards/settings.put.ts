import { z } from 'zod'

const Body = z.object({ perDay: z.number().int().min(1).max(10) })

/** How many daily tasks each student gets. */
export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const body = await readValid(event, Body)
  await setSetting('quests', body, admin.id)
  return { ok: true }
})
