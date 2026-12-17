import { z } from 'zod'

const Body = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** The question on screen for a contest play, with its clock. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { lang } = await readValid(event, Body)
  const play = await ownPlay(id, Number(getRouterParam(event, 'id')))
  return nextQuestion(play, lang)
})
