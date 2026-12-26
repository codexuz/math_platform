import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** The mock tests of the learner's course. */
export default defineEventHandler(async (event): Promise<MocksView> => {
  const { id } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const view = await mocksView(id, lang)
  if (!view) throw createError({ statusCode: 404, statusMessage: 'no_courses' })
  return view
})
