import { z } from 'zod'

const Body = z.object({
  mode: z.enum(['random', 'friend', 'join', 'bot']),
  /** A friend's code, to join their room. */
  code: z.string().regex(/^\d{4}$/).optional(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
}).refine(b => b.mode !== 'join' || b.code, { message: 'code', path: ['code'] })

/** Tug of war: finds a rival, opens a room for a friend, joins one, or plays the bot. */
export default defineEventHandler(async (event): Promise<{ id: number }> => {
  const { id } = await requireUser(event)
  limit(`tug:${id}`, 60, 10 * 60_000)
  const { mode, code, lang } = await readValid(event, Body)
  // Four digits can be guessed; a few tries are enough to type one right.
  if (mode === 'join') limit(`tug-code:${id}`, 10, 5 * 60_000)
  return { id: await startTug(id, mode, lang, code) }
})
