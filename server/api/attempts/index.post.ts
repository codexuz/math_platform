import { z } from 'zod'

const Body = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('topic'), topicId: z.number().int().positive() }),
  z.object({ mode: z.literal('daily') }),
  z.object({ mode: z.literal('mistakes') }),
  z.object({ mode: z.literal('lesson'), lessonId: z.number().int().positive(), again: z.boolean().optional() }),
  z.object({ mode: z.literal('test'), lessonId: z.number().int().positive() }),
  z.object({ mode: z.literal('exercise'), exerciseId: z.number().int().positive() })
])

/** Starts a practice session (a topic, the daily mix, mistakes, a review), a timed test or a try at an exercise. `player` says which page plays it. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  limit(`start:${user.id}`, 60, 60 * 60_000)
  const body = await readValid(event, Body)
  const id = await startAttempt(user.id, body)
  const { mode } = await ownAttempt(user.id, id)
  return { id, player: mode === 'test' ? 'test' as const : 'practice' as const }
})
