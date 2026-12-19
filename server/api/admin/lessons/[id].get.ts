import { eq, inArray, sql } from 'drizzle-orm'

/** A lesson for the editor: its fields and blocks, the uploads they use and the questions they name. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [row] = await db.select({ lesson: schema.lessons, course: schema.courses }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, id))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const blocks = await lessonBlocks(id)
  const mediaIds = blocks.flatMap(b => (b.data.kind === 'video' || b.data.kind === 'file') && b.data.mediaId ? [b.data.mediaId] : [])
  const media = mediaIds.length ? await db.select().from(schema.media).where(inArray(schema.media.id, mediaIds)) : []
  const qIds = [...new Set(blocks.flatMap(b => b.data.kind === 'exercise' ? b.data.questionIds : b.data.kind === 'video' ? b.data.markers.flatMap(m => (m.questionId ? [m.questionId] : [])) : []))]
  const questions = qIds.length
    ? await db.select({ id: schema.questions.id, status: schema.questions.status, stem: sql<string>`${schema.questions.content}->'uz'->>'stem'` }).from(schema.questions).where(inArray(schema.questions.id, qIds))
    : []
  return {
    lesson: { ...row.lesson, createdAt: row.lesson.createdAt.toISOString(), updatedAt: row.lesson.updatedAt.toISOString() },
    course: { id: row.course.id, slug: row.course.slug, title: row.course.title.uz },
    blocks: blocks.map(b => ({ id: b.id, data: b.data })),
    media: Object.fromEntries(media.map(m => [m.id, mediaView(m)])),
    questions: Object.fromEntries(questions.map(q => [q.id, q]))
  }
})
