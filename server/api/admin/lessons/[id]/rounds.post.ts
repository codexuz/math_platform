import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ game: GameSpecBody })

/** Sample rounds of a level as it stands in the editor, before it is saved. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { game } = await readValid(event, Body)
  const [row] = await useDb().select({ unitId: schema.lessons.unitId, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, id))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  await assertGame(game, row.subject)
  return { rounds: makeRounds({ id, spec: game }, ROUNDS_PER_LEVEL, Math.random, await wordContext(row.subject, 'uz'), { siblings: game.type === 'mix' ? await unitLevels(row.unitId, false) : [] }) }
})
