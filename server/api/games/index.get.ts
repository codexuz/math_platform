import { z } from 'zod'

/** The games of the course that is open, with the learner's best in each. */
export default defineEventHandler(async (event): Promise<ArcadeView> => {
  const { id } = await requireUser(event)
  return arcadeView(id, queryValid(event, z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })).lang)
})
