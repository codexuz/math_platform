import { z } from 'zod'

const Body = z.object({ key: z.enum(['xp', 'correct', 'lessons', 'perfect', 'combo', 'minutes']) })

/** Takes the coins for a finished daily task. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { key } = await readValid(event, Body)
  const day = tashkentDay()
  const quest = (await todayQuests(id, day)).find(q => q.key === key)
  if (!quest || !quest.done) throw createError({ statusCode: 409, statusMessage: 'not_done' })
  if (!(await claimOnce(id, `q:${day}:${key}`, quest.coins))) throw createError({ statusCode: 409, statusMessage: 'claimed' })
  return { coins: quest.coins }
})
