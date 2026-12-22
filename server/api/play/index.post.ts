import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({
  /** A game level, or leave it out to repeat what is due in `courseId`. */
  levelId: z.number().int().positive().optional(),
  courseId: z.number().int().positive().optional(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
}).refine(b => b.levelId || b.courseId, 'levelId or courseId')

/**
 * Starts a level: a couple of rounds that are due for review, then the level's own (its new words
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

  if (!body.levelId) {
    const course = (await openCourses(await learner(userId))).find(c => c.id === body.courseId)
    if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    const rounds = await reviewRounds(userId, course.id, 8, await wordContext(course.subject, body.lang))
    if (!rounds.length) throw createError({ statusCode: 409, statusMessage: 'nothing_due' })
    return { id: await start(course.id, null, rounds), title: '', subject: course.subject, rounds }
  }

  const [row] = await db.select({ level: schema.lessons, course: schema.courses }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
    .where(and(eq(schema.lessons.id, body.levelId), eq(schema.lessons.kind, 'game')))
  if (!row?.level.game) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const state = (await pathView(userId, row.course.slug, body.lang))?.units.flatMap(u => u.levels).find(l => l.id === body.levelId)
  if (!(await isAdmin(userId))) {
    if (!state) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    if (state.premium) throw createError({ statusCode: 403, statusMessage: 'premium' })
    if (state.state === 'locked') throw createError({ statusCode: 403, statusMessage: 'locked' })
  }
  const ctx = await wordContext(row.course.subject, body.lang)
  const own = makeRounds({ id: row.level.id, spec: row.level.game }, ROUNDS_PER_LEVEL, Math.random, ctx, {
    fresh: state?.state !== 'done',
    siblings: row.level.game.type === 'mix' ? await unitLevels(row.level.unitId) : []
  })
  if (!own.length) throw createError({ statusCode: 409, statusMessage: 'empty_level' })
  const rounds = [...await reviewRounds(userId, row.course.id, REVIEW_ROUNDS, ctx), ...own]
  return { id: await start(row.course.id, row.level.id, rounds), title: pickLang(row.level.title, body.lang) || row.level.title.uz, subject: row.course.subject, rounds }
})
