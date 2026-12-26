import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A mock test before it starts: what to expect, and the learner's earlier tries. */
export default defineEventHandler(async (event): Promise<MockView> => {
  const { id } = await requireUser(event)
  return mockView(id, idParam(getRouterParam(event, 'id')), queryValid(event, Query).lang)
})
