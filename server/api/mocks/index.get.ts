import { z } from 'zod'

const Query = z.object({ level: z.coerce.number().int().positive().optional(), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** The mock tests of a level of the learner's course (the one asked for, or the one that suits them). */
export default defineEventHandler(async (event): Promise<MocksView> => {
  const { id } = await requireUser(event)
  const { level, lang } = queryValid(event, Query)
  const view = await mocksView(id, level, lang)
  if (!view) throw createError({ statusCode: 404, statusMessage: 'no_courses' })
  return view
})
