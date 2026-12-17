import { z } from 'zod'

const Query = z.object({ period: z.enum(PERIODS).default('week') })

/** Students ranked by XP for today, this week, month or year. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { period } = queryValid(event, Query)
  const today = tashkentDay()
  const from = periodStart(period, today)
  return { period, from, ...(await ranking(id, from, addDays(today, 1))) }
})
