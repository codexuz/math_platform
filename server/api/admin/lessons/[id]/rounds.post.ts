import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ activities: z.array(ActivityBody).max(ACTIVITIES_MAX), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** Rounds of a lesson as it stands in the builder, or of a review (no activities), to try out. Nothing is kept. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { activities, lang } = await readValid(event, Body)
  const [row] = await useDb().select({ kind: schema.lessons.kind, unitId: schema.lessons.unitId, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, id))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const game: GameSpec | null = row.kind === 'review' ? { type: 'mix' } : specOf(activities)
  if (!game) return { rounds: [] }
  await assertGame(game, row.subject)
  return { rounds: await roundsWithSpeech(makeRounds({ id, spec: game }, ROUNDS_PER_LEVEL, Math.random, await wordContext(row.subject, lang), { siblings: game.type === 'mix' ? await unitGames(row.unitId, false) : [] })) }
})
