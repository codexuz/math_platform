import { and, asc, eq, like } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ courseId: z.coerce.number().int().positive(), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** The words the learner has met in a language course, weakest first. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { courseId, lang } = queryValid(event, Query)
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, courseId))
  const ctx = course && await wordContext(course.subject, lang)
  if (!ctx?.lang) return { words: [] }
  const rows = await db.select().from(schema.reviews)
    .where(and(eq(schema.reviews.userId, id), eq(schema.reviews.courseId, courseId), like(schema.reviews.item, 'w:%'))).orderBy(asc(schema.reviews.box), asc(schema.reviews.dueOn))
  const words = rows.flatMap((r) => {
    const w = ctx.pool.find(x => `w:${x.key}` === r.item)
    const card = w && meetRound([w], ctx).cards[0]
    return card ? [{ key: w.key, ...card, strength: Math.min(4, r.box + 1) }] : []
  })
  await withSpeech(words.map(w => w.say))
  return { words }
})
