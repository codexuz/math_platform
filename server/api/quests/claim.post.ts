import { z } from 'zod'

const Body = z.object({ id: z.number().int().positive() })

/** Takes the coins for a finished daily task. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { id } = await readValid(event, Body)
  const day = tashkentDay()
  const quest = (await todayQuests(userId, day)).find(q => q.id === id)
  if (!quest || !quest.done) throw createError({ statusCode: 409, statusMessage: 'not_done' })
  if (!(await claimOnce(userId, `q:${day}:${id}`, quest.coins))) throw createError({ statusCode: 409, statusMessage: 'claimed' })
  return { coins: quest.coins }
})
