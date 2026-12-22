import { z } from 'zod'

const Query = z.object({ course: z.string().max(60).optional(), level: z.coerce.number().int().positive().optional(), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** The path: a level of the learner's course (or the one asked for) with its units and what is open. */
export default defineEventHandler(async (event): Promise<PathView> => {
  const { id } = await requireUser(event)
  const { course, level, lang } = queryValid(event, Query)
  const view = await pathView(id, { course, level }, lang)
  if (!view) throw createError({ statusCode: 404, statusMessage: 'no_courses' })
  return view
})
