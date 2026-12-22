import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** The words of a lesson, as a small dictionary. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const id = idParam(getRouterParam(event, 'id'))
  const { lesson, course } = await reachLesson(userId, id)
  const keys = wordKeys(await lessonBlocks(id), (await exercisesOf([id])).map(x => x.game))
  const ctx = await wordContext(course.subject, lang)
  const words = keys.flatMap(k => ctx.pool.find(w => w.key === k) ?? []).flatMap(w => wordCard(w, ctx) ?? [])
  await withSpeech(words.map(w => w.say))
  return { lesson: { id, title: pickLang(lesson.title, lang) || lesson.title.uz }, words }
})
