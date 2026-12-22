import { eq } from 'drizzle-orm'

const cell = (v: string | null | undefined) => `"${(v ?? '').replace(/"/g, '""').replace(/^([=+@-])/, '\'$1')}"`

/** Every word a language course teaches, as a table for Excel. "Paste or import words" takes it back. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, id))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const lang = course.subject
  if (!isTaughtLang(lang)) throw createError({ statusCode: 400, statusMessage: 'Only language courses have words.' })
  const steps = await db.select({ id: schema.lessons.id }).from(schema.lessons).where(eq(schema.lessons.courseId, id))
  const blocks = await db.select({ data: schema.lessonBlocks.data }).from(schema.lessonBlocks).innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonBlocks.lessonId)).where(eq(schema.lessons.courseId, id))
  const keys = new Set(wordKeys(blocks, (await exercisesOf(steps.map(s => s.id), true)).map(x => x.game)))
  const words = (await allWords()).filter(w => keys.has(w.key))
  const rows = words.map(w => [w.forms[lang], w.notes[lang]?.article, w.notes[lang]?.reading, w.forms.uz, w.forms.ru, w.forms.en, w.part, w.example?.[lang], w.notes[lang]?.related, w.category, w.emoji])
  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="${course.slug}-words.csv"`)
  // With a byte order mark, so Excel reads the letters right.
  return `\uFEFF${[['word', 'article', 'reading', 'uzbek', 'russian', 'english', 'part of speech', 'example', 'related', 'group', 'emoji'], ...rows].map(r => r.map(cell).join(';')).join('\r\n')}`
})
