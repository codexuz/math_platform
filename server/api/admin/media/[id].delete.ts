import { eq, sql } from 'drizzle-orm'

/** Deletes an upload and its copies, unless a question, a lesson or a word still shows or plays it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [m] = await db.select().from(schema.media).where(eq(schema.media.id, id))
  if (!m) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const users = await db.select({ id: schema.questions.id }).from(schema.questions)
    .where(sql`${schema.questions.content}::text like ${`%/media/${m.key}%`}`).limit(5)
  if (users.length) throw createError({ statusCode: 409, statusMessage: `Used by question ${users.map(u => `#${u.id}`).join(', ')}. Remove it there first.` })
  const [mock] = await db.select({ title: schema.mockTests.title }).from(schema.mockQuestions).innerJoin(schema.mockTests, eq(schema.mockTests.id, schema.mockQuestions.mockId))
    .where(sql`${schema.mockQuestions.content}::text like ${`%/media/${m.key}%`}`).limit(1)
  if (mock) throw createError({ statusCode: 409, statusMessage: `Used by the mock test “${mock.title.uz}”. Remove it there first.` })
  const lessons = await db.select({ id: schema.lessonBlocks.lessonId }).from(schema.lessonBlocks)
    .where(sql`(${schema.lessonBlocks.data}->>'mediaId')::int = ${id} or ${schema.lessonBlocks.data}::text like ${`%/media/${m.key}%`}`).limit(5)
  if (lessons.length) throw createError({ statusCode: 409, statusMessage: `Used by lesson ${[...new Set(lessons.map(l => `#${l.id}`))].join(', ')}. Remove it there first.` })
  const [exercise] = await db.select({ id: schema.exercises.lessonId }).from(schema.exercises).where(sql`${schema.exercises.material}::text like ${`%/media/${m.key}%`}`).limit(1)
  if (exercise) throw createError({ statusCode: 409, statusMessage: `Used by an exercise of lesson #${exercise.id}. Remove it there first.` })
  const [word] = await db.select({ forms: schema.words.forms }).from(schema.words).where(eq(schema.words.image, `/media/${m.key}`)).limit(1)
  if (word) throw createError({ statusCode: 409, statusMessage: `It is the picture of the word “${word.forms.en || word.forms.uz}”. Change it there first.` })
  const store = mediaStore()
  for (const f of ['main', ...Object.keys(m.variants)]) await store.remove(`${m.key}/${f}`)
  await db.delete(schema.media).where(eq(schema.media.id, id))
  forgetMedia(m.key)
  return { ok: true }
})
