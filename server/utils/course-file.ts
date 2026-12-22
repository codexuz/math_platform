/**
 * A course as a file: the whole of it (levels, units, steps, lecture blocks, games, questions, and
 * the words it uses) without ids, so it can be kept as a backup, moved to another installation or
 * copied. Reading one always makes a new draft course. Uploads are named, not contained: a block
 * whose upload this installation does not have is left out and counted.
 */
import { asc, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'

const FileQuestion = QuestionBody.pick({ type: true, content: true, answer: true, difficulty: true })
const FileStep = z.object({
  kind: z.enum(STEP_KINDS), title: LocText(160), summary: LocTextOpt(600), premium: z.boolean().default(false), testMinutes: z.number().int().min(1).max(180).default(15),
  blocks: z.array(BlockBody).max(60).default([]), activities: z.array(ActivityBody).max(ACTIVITIES_MAX).default([]),
  questions: z.array(FileQuestion).max(LESSON_PROBLEMS_MAX).default([]), testQuestions: z.array(FileQuestion).max(LESSON_PROBLEMS_MAX).default([])
})
export const CourseFile = z.object({
  // The first name of the site; it stays, so that files saved earlier still open.
  app: z.literal('mathmee-course', 'This is not a course file saved from here.'),
  version: z.literal(1, 'This file is from a newer version.'),
  course: CourseBody.pick({ subject: true, emoji: true, title: true, description: true, exams: true, premium: true }),
  words: z.array(FileWord).max(2000).default([]),
  levels: z.array(LevelBody.extend({ units: z.array(UnitBody.extend({ steps: z.array(FileStep).max(200) })).max(100) })).min(1).max(30)
})
export type CourseFileData = z.output<typeof CourseFile>

/** Writes a course out. */
export async function courseToFile(id: number) {
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, id))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [levels, units, steps] = await Promise.all([
    db.select().from(schema.courseLevels).where(eq(schema.courseLevels.courseId, id)).orderBy(asc(schema.courseLevels.position), asc(schema.courseLevels.id)),
    db.select().from(schema.units).where(eq(schema.units.courseId, id)).orderBy(asc(schema.units.position), asc(schema.units.id)),
    db.select().from(schema.lessons).where(eq(schema.lessons.courseId, id)).orderBy(asc(schema.lessons.position), asc(schema.lessons.id))
  ])
  const blocks = steps.length ? await db.select().from(schema.lessonBlocks).where(inArray(schema.lessonBlocks.lessonId, steps.map(s => s.id))).orderBy(asc(schema.lessonBlocks.position), asc(schema.lessonBlocks.id)) : []
  const ids = [...new Set(steps.flatMap(s => [...s.questionIds, ...s.testQuestionIds]))]
  const questions = new Map((ids.length ? await db.select().from(schema.questions).where(inArray(schema.questions.id, ids)) : []).map(q => [q.id, { type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty }]))
  const ask = (list: number[]) => list.flatMap(q => questions.get(q) ?? [])
  const keys = new Set([
    ...steps.flatMap(s => activitiesOf(s.game).flatMap(a => (a.type === 'words' ? a.words : []))),
    ...blocks.flatMap(b => (b.data.kind === 'words' ? b.data.words : []))
  ])
  return {
    app: 'mathmee-course' as const, version: 1 as const,
    course: { subject: course.subject, emoji: course.emoji, title: course.title, description: course.description, exams: course.exams, premium: course.premium },
    words: (await allWords()).filter(w => keys.has(w.key)).map(({ id: _, ...w }) => w),
    levels: levels.map(l => ({
      title: l.title, grade: l.grade,
      units: units.filter(u => u.levelId === l.id).map(u => ({
        title: u.title, emoji: u.emoji, chestCoins: u.chestCoins,
        steps: steps.filter(s => s.unitId === u.id).map(s => ({
          kind: s.kind, title: s.title, summary: s.summary, premium: s.premium, testMinutes: s.testMinutes,
          // A marker's question is of this installation; the marker itself stays.
          blocks: blocks.filter(b => b.lessonId === s.id).map(b => (b.data.kind === 'video' ? { ...b.data, markers: b.data.markers.map(m => ({ at: m.at, label: m.label })) } : b.data)),
          activities: activitiesOf(s.game), questions: ask(s.questionIds), testQuestions: ask(s.testQuestionIds)
        }))
      }))
    }))
  }
}

/** Makes a new draft course of a file. Words the shared list already has stay as they are. */
export async function courseFromFile(file: CourseFileData, userId: number) {
  const db = useDb()
  const steps = file.levels.flatMap(l => l.units.flatMap(u => u.steps))
  for (const s of steps) {
    for (const [i, q] of [...s.questions, ...s.testQuestions].entries()) {
      const problem = questionProblem(q.type, q.content, q.answer)
      if (problem) throw createError({ statusCode: 400, statusMessage: `“${s.title.uz}”, question ${i + 1}: ${problem}` })
    }
  }
  const blocks = steps.flatMap(s => s.blocks) as BlockData[]
  const mediaIds = [...new Set(blocks.flatMap(b => ((b.kind === 'video' || b.kind === 'file') && b.mediaId ? [b.mediaId] : [])))]
  const uploads = new Map((mediaIds.length ? await db.select({ id: schema.media.id, kind: schema.media.kind }).from(schema.media).where(inArray(schema.media.id, mediaIds)) : []).map(m => [m.id, m.kind]))
  const keys = new Set((await db.select({ key: schema.media.key }).from(schema.media).where(inArray(schema.media.kind, ['image', 'audio']))).map(m => `/media/${m.key}`))
  const here = (b: BlockData) => (b.kind === 'video' ? b.source !== 'upload' || uploads.get(b.mediaId!) === 'video' : b.kind === 'file' ? uploads.get(b.mediaId) === 'file' : b.kind === 'image' || b.kind === 'audio' ? keys.has(b.url) : true)
  if (file.words.length) await db.insert(schema.words).values(file.words).onConflictDoNothing()
  for (const s of steps) {
    for (const a of s.activities) await assertGame(a, file.course.subject)
    for (const b of s.blocks) if (b.kind === 'words') await assertGame({ type: 'words', words: b.words, games: [] }, file.course.subject)
  }
  return db.transaction(async (tx) => {
    const [{ next } = { next: 0 }] = await tx.select({ next: sql<number>`coalesce(max(${schema.courses.position}) + 1, 0)::int` }).from(schema.courses)
    const [course] = await tx.insert(schema.courses).values({ ...file.course, slug: await freeSlug(file.course.title.uz, tx), position: next }).returning({ id: schema.courses.id })
    const courseId = course!.id
    const topicId = await courseTopic(courseId, tx)
    const ask = async (list: z.output<typeof FileQuestion>[]) => (list.length ? await tx.insert(schema.questions).values(list.map(q => ({ ...q, topicId, exams: [], status: 'draft' as const, createdBy: userId }))).returning({ id: schema.questions.id }) : []).map(q => q.id)
    let position = 0
    for (const [i, l] of file.levels.entries()) {
      const [level] = await tx.insert(schema.courseLevels).values({ courseId, title: l.title, grade: l.grade, position: i }).returning({ id: schema.courseLevels.id })
      for (const u of l.units) {
        const [unit] = await tx.insert(schema.units).values({ courseId, levelId: level!.id, title: u.title, emoji: u.emoji, chestCoins: u.chestCoins, position: position++ }).returning({ id: schema.units.id })
        for (const [k, s] of u.steps.entries()) {
          const own = (s.blocks as BlockData[]).filter(here)
          const [row] = await tx.insert(schema.lessons).values({
            courseId, unitId: unit!.id, kind: s.kind, title: s.title, summary: s.summary, premium: s.premium, testMinutes: s.testMinutes, position: k,
            game: s.kind === 'lesson' ? specOf(s.activities as Activity[]) : null, questionIds: await ask(s.questions), testQuestionIds: await ask(s.testQuestions),
            durationSec: lessonSeconds(own.map(data => ({ data })))
          }).returning({ id: schema.lessons.id })
          if (own.length) await tx.insert(schema.lessonBlocks).values(own.map((data, at) => ({ lessonId: row!.id, position: at, kind: data.kind, data })))
        }
      }
    }
    return { id: courseId, missing: blocks.filter(b => !here(b)).length }
  })
}
