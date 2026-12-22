import { and, eq, ne } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({
  /** A lesson or a review step, or leave it out to repeat what is due in `courseId`. */
  lessonId: z.number().int().positive().optional(),
  courseId: z.number().int().positive().optional(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
}).refine(b => b.lessonId || b.courseId, 'lessonId or courseId')

/**
 * Starts a lesson's games: a couple of rounds that are due for review, then the lesson's own (its new words
 * first). The rounds are kept with the play, so the moves are checked against what was asked.
 */
export default defineEventHandler(async (event): Promise<PlayStart> => {
  const { id: userId } = await requireUser(event)
  limit(`play:${userId}`, 120, 60 * 60_000)
  const body = await readValid(event, Body)
  const db = useDb()
  await dropOldPlays(userId)
  const start = async (courseId: number, lessonId: number | null, rounds: Round[]) => {
    const [row] = await db.insert(schema.levelPlays).values({ userId, courseId, lessonId, rounds, total: rounds.filter(r => r.game !== 'meet').length }).returning({ id: schema.levelPlays.id })
    return row!.id
  }

  if (!body.lessonId) {
    const course = (await openCourses(await learner(userId))).find(c => c.id === body.courseId)
    if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    const rounds = await reviewRounds(userId, course.id, 8, await wordContext(course.subject, body.lang))
    if (!rounds.length) throw createError({ statusCode: 409, statusMessage: 'nothing_due' })
    await roundsWithSpeech(rounds)
    return { id: await start(course.id, null, rounds), title: '', rounds }
  }

  const [row] = await db.select({ step: schema.lessons, course: schema.courses }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
    .where(and(eq(schema.lessons.id, body.lessonId), ne(schema.lessons.kind, 'test')))
  const spec: GameSpec | null = row?.step.kind === 'review' ? { type: 'mix' } : row?.step.game ?? null
  if (!row || !spec) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const state = (await stepPlace(userId, body.lessonId, body.lang))?.step
  if (!(await isAdmin(userId))) {
    if (!state) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    if (state.premium) throw createError({ statusCode: 403, statusMessage: 'premium' })
    if (state.state === 'locked') throw createError({ statusCode: 403, statusMessage: 'locked' })
  }
  const ctx = await wordContext(row.course.subject, body.lang)
  const own = makeRounds({ id: row.step.id, spec }, ROUNDS_PER_LEVEL, Math.random, ctx, {
    fresh: state?.state !== 'done',
    siblings: spec.type === 'mix' ? await unitGames(row.step.unitId) : []
  })
  if (!own.length) throw createError({ statusCode: 409, statusMessage: 'empty_level' })
  const rounds = await roundsWithSpeech([...await reviewRounds(userId, row.course.id, REVIEW_ROUNDS, ctx), ...own])
  return { id: await start(row.course.id, row.step.id, rounds), title: pickLang(row.step.title, body.lang) || row.step.title.uz, rounds }
})
