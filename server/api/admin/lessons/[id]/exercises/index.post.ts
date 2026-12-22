import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ exercises: z.array(NewExercise).min(1).max(EXERCISES_MAX) })

/** Adds exercises at the end of a lesson: one a teacher starts, or several that AI drafted. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { exercises } = await readValid(event, Body)
  const db = useDb()
  const [step] = await db.select({ kind: schema.lessons.kind, courseId: schema.lessons.courseId, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, id))
  if (!step) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (step.kind !== 'lesson') throw createError({ statusCode: 400, statusMessage: 'Only lessons have exercises.' })
  for (const x of exercises) await assertExercise(x, step.subject)
  const ids = await db.transaction(async (tx) => {
    const [{ n, next } = { n: 0, next: 0 }] = await tx.select({ n: sql<number>`count(*)::int`, next: sql<number>`coalesce(max(${schema.exercises.position}) + 1, 0)::int` }).from(schema.exercises).where(eq(schema.exercises.lessonId, id))
    if (n + exercises.length > EXERCISES_MAX) throw createError({ statusCode: 400, statusMessage: `A lesson holds ${EXERCISES_MAX} exercises.` })
    const rows = await tx.insert(schema.exercises).values(exercises.map((x, i) => ({
      ...x, game: x.form === 'game' ? x.game ?? null : null, courseId: step.courseId, lessonId: id, position: next + i, settings: x.settings ?? (x.form === 'game' ? GAME_SETTINGS : DEFAULT_SETTINGS)
    }))).returning({ id: schema.exercises.id })
    return rows.map(r => r.id)
  })
  if (exercises.some(x => x.game?.type === 'sentences')) void queueSpeech()
  return { ids, ...await keepWhole(id) }
})
