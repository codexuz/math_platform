import { z } from 'zod'

const Body = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('topic'), topicId: z.number().int().positive() }),
  z.object({ mode: z.literal('daily') }),
  z.object({ mode: z.literal('mistakes') }),
  z.object({ mode: z.literal('mock'), testId: z.number().int().positive() })
])

/** Starts a practice session or a mock (or returns the unfinished mock of that test). */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  limit(`start:${user.id}`, 60, 60 * 60_000)
  const body = await readValid(event, Body)
  return { id: await startAttempt(user.id, body) }
})
