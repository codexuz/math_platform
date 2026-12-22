import { z } from 'zod'

const Body = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('topic'), topicId: z.number().int().positive() }),
  z.object({ mode: z.literal('daily') }),
  z.object({ mode: z.literal('mistakes') }),
  z.object({ mode: z.literal('lesson'), lessonId: z.number().int().positive(), again: z.boolean().optional() }),
  z.object({ mode: z.literal('test'), lessonId: z.number().int().positive() })
])

/** Starts a practice session (a topic, the daily mix, mistakes, a lesson's problems or a review) or a timed test. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  limit(`start:${user.id}`, 60, 60 * 60_000)
  const body = await readValid(event, Body)
  return { id: await startAttempt(user.id, body) }
})
