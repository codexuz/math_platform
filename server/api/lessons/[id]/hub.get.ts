import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** The page of a lesson: its lecture, words and exercises with how far the learner is in each. */
export default defineEventHandler(async (event): Promise<LessonHub> => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const id = idParam(getRouterParam(event, 'id'))
  const { lesson, course, place } = await reachLesson(userId, id, lang)
  if (lesson.kind !== 'lesson') throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const blocks = await lessonBlocks(id)
  const own = await exercisesOf([id])
  const at = await standings(userId, own)
  const [progress] = await useDb().select().from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), eq(schema.lessonProgress.lessonId, id)))
  const n = (...kinds: BlockKind[]) => blocks.filter(b => kinds.includes(b.data.kind)).length
  const theory = { videos: n('video'), notes: n('text', 'image', 'audio', 'embed'), files: n('file'), seen: !!progress?.completedAt }
  const words = wordKeys(blocks, own.map(x => x.game)).length
  const say = (l: Localized) => pickLang(l, lang) || l.uz
  return {
    id, title: say(lesson.title), summary: lesson.summary ? say(lesson.summary) : null,
    course: { id: course.id, title: say(course.title), emoji: courseEmoji(course) },
    unit: place?.unit.title ?? '', number: place?.number ?? 0,
    done: place?.step.state === 'done', stars: place?.step.stars ?? 0, percent: place?.step.percent ?? 0,
    minutes: lesson.minutes, dueAt: lesson.dueAt?.toISOString() ?? null, coins: course.lessonCoins,
    theory: theory.videos + theory.notes + theory.files ? theory : null,
    vocabulary: words ? { words, seen: !!progress?.wordsAt } : null,
    exercises: own.map(x => exerciseCard(x, at.get(x.id), lang)),
    next: place?.next ?? null
  }
})
