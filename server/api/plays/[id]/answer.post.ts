import { z } from 'zod'

const Body = z.object({
  given: z.string().max(20).nullable(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
})

/** Marks the answer to the question on screen; a null answer means time ran out. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  limit(`play:${id}`, 120, 60_000)
  const body = await readValid(event, Body)
  const play = await ownPlay(id, Number(getRouterParam(event, 'id')))
  return answerQuestion(play, body.given, body.lang)
})
