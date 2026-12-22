import { z } from 'zod'

const Body = z.object({
  /** One of these: a lesson's game, a review step, a lesson's words, or a course to repeat what is due in it. */
  exerciseId: z.number().int().positive().optional(),
  lessonId: z.number().int().positive().optional(),
  wordsOf: z.number().int().positive().optional(),
  courseId: z.number().int().positive().optional(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
}).refine(b => b.exerciseId || b.lessonId || b.wordsOf || b.courseId, 'What to play')

/**
 * Starts a game: of an exercise (after a couple of rounds that are due for review; new words are
 * shown first), of a review step, with a lesson's words, or with what is due. The rounds are kept
 * with the play, so the moves are checked against what was asked.
 */
export default defineEventHandler(async (event): Promise<PlayStart> => {
  const { id: userId } = await requireUser(event)
  limit(`play:${userId}`, 120, 60 * 60_000)
  const body = await readValid(event, Body)
  const db = useDb()
  await dropOldPlays(userId)
  const start = async (at: { courseId: number, lessonId?: number, exerciseId?: number }, title: string, rounds: Round[]): Promise<PlayStart> => {
    await roundsWithSpeech(rounds)
    const [row] = await db.insert(schema.levelPlays).values({ userId, ...at, rounds, total: rounds.filter(r => r.game !== 'meet').length }).returning({ id: schema.levelPlays.id })
    return { id: row!.id, title, rounds }
  }

  if (body.exerciseId) {
    const { exercise: x, course } = await openExercise(userId, body.exerciseId)
    if (!x.game) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    const at = (await standings(userId, [x])).get(x.id)
    if (!mayStart(x.settings, at?.used ?? 0) && !(await isAdmin(userId))) throw createError({ statusCode: 409, statusMessage: 'no_tries' })
    const ctx = await wordContext(course.subject, body.lang)
    const own = makeRounds({ id: x.lessonId, spec: x.game }, ROUNDS_PER_LEVEL, Math.random, ctx, { fresh: !at?.used })
    if (!own.length) throw createError({ statusCode: 409, statusMessage: 'empty_level' })
    return start({ courseId: course.id, lessonId: x.lessonId, exerciseId: x.id }, exerciseName(x, body.lang), [...await reviewRounds(userId, course.id, REVIEW_ROUNDS, ctx), ...own])
  }

  if (body.wordsOf) {
    const { lesson, course } = await reachLesson(userId, body.wordsOf)
    const ctx = await wordContext(course.subject, body.lang)
    const words = wordKeys(await lessonBlocks(lesson.id), (await exercisesOf([lesson.id])).map(x => x.game))
    const rounds = words.length ? makeRounds({ id: lesson.id, spec: { type: 'words', words, games: ['pairs', 'catch', 'build'] } }, Math.min(ROUNDS_PER_LEVEL, words.length + 1), Math.random, ctx) : []
    if (!rounds.length) throw createError({ statusCode: 409, statusMessage: 'empty_level' })
    return start({ courseId: course.id }, pickLang(lesson.title, body.lang) || lesson.title.uz, rounds)
  }

  if (!body.lessonId) {
    const course = (await openCourses(await learner(userId))).find(c => c.id === body.courseId)
    if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    const rounds = await reviewRounds(userId, course.id, 8, await wordContext(course.subject, body.lang))
    if (!rounds.length) throw createError({ statusCode: 409, statusMessage: 'nothing_due' })
    return start({ courseId: course.id }, '', rounds)
  }

  const { lesson, course } = await reachLesson(userId, body.lessonId)
  if (lesson.kind !== 'review') throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const ctx = await wordContext(course.subject, body.lang)
  const own = makeRounds({ id: lesson.id, spec: { type: 'mix' } }, ROUNDS_PER_LEVEL, Math.random, ctx, { siblings: await unitGames(lesson.unitId) })
  if (!own.length) throw createError({ statusCode: 409, statusMessage: 'empty_level' })
  return start({ courseId: course.id, lessonId: lesson.id }, pickLang(lesson.title, body.lang) || lesson.title.uz, [...await reviewRounds(userId, course.id, REVIEW_ROUNDS, ctx), ...own])
})
