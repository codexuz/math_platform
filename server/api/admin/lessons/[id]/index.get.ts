import { eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A step for its page in the builder: its fields, exercises, words, questions and lecture blocks, with the uploads and questions they name. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { lang } = queryValid(event, Query)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [row] = await db.select({ lesson: schema.lessons, course: schema.courses, unit: schema.units }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId)).where(eq(schema.lessons.id, id))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const blocks = await lessonBlocks(id)
  const mediaIds = blocks.flatMap(b => (b.data.kind === 'video' || b.data.kind === 'file') && b.data.mediaId ? [b.data.mediaId] : [])
  const media = mediaIds.length ? await db.select().from(schema.media).where(inArray(schema.media.id, mediaIds)) : []
  const own = await exercisesOf([id], true)
  const reach = await wordContext(row.course.subject, lang)
  const sheet = (await testQuestions([id])).get(id) ?? []
  const qIds = [...new Set([...own.flatMap(x => x.questionIds), ...sheet, ...blocks.flatMap(b => b.data.kind === 'video' ? b.data.markers.flatMap(m => (m.questionId ? [m.questionId] : [])) : [])])]
  const questions = qIds.length
    ? await db.select({ id: schema.questions.id, points: schema.questions.points, type: schema.questions.type, content: schema.questions.content, answer: schema.questions.answer, difficulty: schema.questions.difficulty }).from(schema.questions).where(inArray(schema.questions.id, qIds))
    : []
  const job = await writingJob(row.course.id)
  return {
    ai: !!(await aiSettings()).provider,
    /** The AI job that is writing this step now. */
    job: job?.steps.includes(id) ? job.id : null,
    unit: { id: row.unit.id, levelId: row.unit.levelId, title: row.unit.title },
    /** The unit's steps, for what a review repeats and what is missing before learners can see a step. */
    mates: await builderSteps({ unitId: row.unit.id }),
    /** The lecture as learners see it, for the page itself and the phone. */
    shown: await studentBlocks(blocks, lang, row.course.subject),
    exercises: own.map(x => ({
      id: x.id, form: x.form, title: x.title, name: exerciseName(x, 'en'), instructions: x.instructions, game: x.game, questionIds: x.questionIds, material: x.material, settings: x.settings, gap: gapOf(x)
    })),
    /** The lesson's words as learners get them on their page. */
    words: wordKeys(blocks, own.map(x => x.game)).flatMap(k => reach.pool.find(w => w.key === k) ?? []).flatMap(w => wordCard(w, reach) ?? []),
    /** Open reports by question. */
    reports: Object.fromEntries(await openReports(qIds)),
    lesson: { ...row.lesson, /** A test's questions, in order. */ questionIds: sheet, opensAt: row.lesson.opensAt?.toISOString() ?? null, dueAt: row.lesson.dueAt?.toISOString() ?? null, createdAt: row.lesson.createdAt.toISOString(), updatedAt: row.lesson.updatedAt.toISOString() },
    course: { id: row.course.id, slug: row.course.slug, title: row.course.title, subject: row.course.subject, status: row.course.status },
    blocks: blocks.map(b => ({ id: b.id, data: b.data })),
    /** The blocks and exercises in the one order they stand in. */
    order: [...blocks.map(b => ({ kind: 'block' as const, id: b.id, at: b.position })), ...own.map(x => ({ kind: 'exercise' as const, id: x.id, at: x.position }))].sort((a, b) => a.at - b.at).map(({ kind, id }) => ({ kind, id })),
    media: Object.fromEntries(media.map(m => [m.id, mediaView(m)])),
    questions: Object.fromEntries(questions.map(q => [q.id, { ...q, stem: q.content.uz.stem }]))
  }
})
