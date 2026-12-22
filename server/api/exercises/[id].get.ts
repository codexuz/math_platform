import { and, desc, eq, inArray, isNotNull } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** An exercise before it starts: its rules, the learner's tries at it and what comes after it. */
export default defineEventHandler(async (event): Promise<ExerciseView> => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const { exercise: x, lesson, course } = await openExercise(userId, idParam(getRouterParam(event, 'id')))
  const db = useDb()
  const own = await exercisesOf([lesson.id])
  const at = await standings(userId, own)
  const here = at.get(x.id)
  const say = (l: Localized) => pickLang(l, lang) || l.uz
  const [written] = x.questionIds.length
    ? await db.select({ id: schema.questions.id }).from(schema.questions).where(and(inArray(schema.questions.id, x.questionIds), eq(schema.questions.type, 'essay'))).limit(1)
    : []
  const tries = await db.select().from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.exerciseId, x.id), isNotNull(schema.attempts.finishedAt))).orderBy(desc(schema.attempts.finishedAt)).limit(20)
  const later = [...own.slice(own.findIndex(e => e.id === x.id) + 1), ...own].find(e => e.id !== x.id && !at.get(e.id)?.passed)
  return {
    ...exerciseCard(x, here, lang),
    lesson: { id: lesson.id, title: say(lesson.title) }, course: say(course.title),
    instructions: x.instructions?.uz ? say(x.instructions) : null,
    answers: x.settings.answers, dueAt: lesson.dueAt?.toISOString() ?? null, written: !!written, openTry: here?.open ?? null,
    history: tries.map(a => ({ id: a.id, at: a.finishedAt!.toISOString(), percent: a.score?.scaled ?? percentOf(a.correct, a.questionIds.length), late: a.late, waiting: a.waiting, feedback: a.feedback })),
    next: later?.id ?? null
  }
})
