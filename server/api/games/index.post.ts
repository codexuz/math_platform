import { z } from 'zod'

const Body = z.object({ game: z.enum(ARCADE_GAMES), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** Starts a round of a game: its questions, kept with the round so the moves are checked against them. */
export default defineEventHandler(async (event): Promise<ArcadeRound> => {
  const { id } = await requireUser(event)
  limit(`games:${id}`, 120, 60 * 60_000)
  const { game, lang } = await readValid(event, Body)
  return startArcade(id, game, lang)
})
