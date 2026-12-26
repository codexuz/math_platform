/**
 * A course as a file: the whole of it (levels, units, steps, lecture blocks, games, questions,
 * mock tests, and the words it uses) without ids, so it can be kept as a backup, moved to another installation or
 * copied. Reading one always makes a new draft course. Uploads are named, not contained: a block
 * whose upload this installation does not have is left out and counted.
 */
import { asc, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'

const FileQuestion = QuestionBody
const FileExercise = NewExercise.omit({ questions: true }).extend({ settings: SettingsBody, /** After how many of the lesson's blocks it comes; left out, after them all. */ after: z.number().int().min(0).max(60).optional(), questions: z.array(FileQuestion).max(LESSON_PROBLEMS_MAX).default([]) })
/** A step of a file saved before lessons had separate exercises: its games and problems become exercises. */
const fromFirst = (v: unknown) => {
  if (!v || typeof v !== 'object' || !('activities' in v || 'questions' in v)) return v
  const { activities, questions, ...step } = v as { activities?: unknown[], questions?: unknown[], kind?: unknown }
  if (step.kind !== 'lesson') return step
  return {
    ...step,
    exercises: [
      ...(activities ?? []).map(game => ({ form: 'game', game, settings: GAME_SETTINGS })),
      ...(questions?.length ? [{ form: 'quiz', questions, settings: { ...DEFAULT_SETTINGS, pass: 0 } }] : [])
    ]
  }
}
/** Courses for entrance exams are gone: one saved earlier becomes an ordinary course. */
const fromExam = (v: unknown) => (v && typeof v === 'object' && 'subject' in v && v.subject === 'exam' ? { ...v, subject: 'general' } : v)
const FileStep = z.preprocess(fromFirst, z.object({
  kind: z.enum(STEP_KINDS), title: LocText(160), summary: LocTextOpt(600), premium: z.boolean().default(false), testMinutes: z.number().int().min(1).max(180).default(15),
  minutes: z.number().int().min(1).max(600).nullable().default(null),
  blocks: z.array(BlockBody).max(60).default([]), exercises: z.array(FileExercise).max(EXERCISES_MAX).default([]),
  testQuestions: z.array(FileQuestion).max(LESSON_PROBLEMS_MAX).default([])
}))
const FileMock = z.object({
  title: LocText(160), summary: LocTextOpt(600), minutes: z.number().int().min(1).max(MOCK_MINUTES_MAX).default(60), premium: z.boolean().default(false),
  questions: z.array(FileQuestion).max(MOCK_QUESTIONS_MAX).default([])
})
export const CourseFile = z.object({
  // The first name of the site; it stays, so that files saved earlier still open.
  app: z.literal('mathmee-course', 'This is not a course file saved from here.'),
  version: z.union([z.literal(1), z.literal(2)], 'This file is from a newer version.'),
  course: z.preprocess(fromExam, CourseBody.pick({ subject: true, emoji: true, title: true, description: true, premium: true, sequential: true, lessonCoins: true, completionCoins: true })),
  words: z.array(FileWord).max(2000).default([]),
  levels: z.array(LevelBody.extend({ units: z.array(UnitBody.extend({ steps: z.array(FileStep).max(200) })).max(100), mocks: z.array(FileMock).max(100).default([]) })).min(1).max(30)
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
  const exercises = await exercisesOf(steps.map(s => s.id), true)
  const questions = steps.length ? await db.select().from(schema.questions).where(inArray(schema.questions.lessonId, steps.map(s => s.id))).orderBy(asc(schema.questions.position), asc(schema.questions.id)) : []
  const mocks = await db.select().from(schema.mockTests).where(eq(schema.mockTests.courseId, id)).orderBy(asc(schema.mockTests.position), asc(schema.mockTests.id))
  const mockQuestions = mocks.length ? await db.select().from(schema.mockQuestions).where(inArray(schema.mockQuestions.mockId, mocks.map(m => m.id))).orderBy(asc(schema.mockQuestions.position), asc(schema.mockQuestions.id)) : []
  const plain = (q: Pick<typeof schema.questions.$inferSelect, 'type' | 'content' | 'answer' | 'difficulty' | 'points'>) => ({ type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty, points: q.points })
  const ask = (lessonId: number, exerciseId: number | null) => questions.filter(q => q.lessonId === lessonId && q.exerciseId === exerciseId).map(plain)
  const keys = new Set([
    ...exercises.flatMap(x => (x.game?.type === 'words' ? x.game.words : [])),
    ...blocks.flatMap(b => (b.data.kind === 'words' ? b.data.words : []))
  ])
  return {
    app: 'mathmee-course' as const, version: 2 as const,
    course: { subject: course.subject, emoji: course.emoji, title: course.title, description: course.description, premium: course.premium, sequential: course.sequential, lessonCoins: course.lessonCoins, completionCoins: course.completionCoins },
    words: (await allWords()).filter(w => keys.has(w.key)).map(({ id: _, ...w }) => w),
    levels: levels.map(l => ({
      title: l.title, grade: l.grade,
      units: units.filter(u => u.levelId === l.id).map(u => ({
        title: u.title, emoji: u.emoji, chestCoins: u.chestCoins, hidden: u.hidden,
        steps: steps.filter(s => s.unitId === u.id).map(s => ({
          kind: s.kind, title: s.title, summary: s.summary, premium: s.premium, testMinutes: s.testMinutes, minutes: s.minutes,
          // A marker's question is of this installation; the marker itself stays.
          blocks: blocks.filter(b => b.lessonId === s.id).map(b => (b.data.kind === 'video' ? { ...b.data, markers: b.data.markers.map(m => ({ at: m.at, label: m.label })) } : b.data)),
          exercises: exercises.filter(x => x.lessonId === s.id).map(x => ({ form: x.form, title: x.title, instructions: x.instructions, game: x.game, material: x.material, settings: x.settings, after: blocks.filter(b => b.lessonId === s.id && b.position < x.position).length, questions: ask(s.id, x.id) })),
          testQuestions: s.kind === 'test' ? ask(s.id, null) : []
        }))
      })),
      mocks: mocks.filter(m => m.levelId === l.id).map(m => ({ title: m.title, summary: m.summary, minutes: m.minutes, premium: m.premium, questions: mockQuestions.filter(q => q.mockId === m.id).map(plain) }))
    }))
  }
}

/** Makes a new draft course of a file. Words the shared list already has stay as they are. */
export async function courseFromFile(file: CourseFileData, userId: number) {
  const db = useDb()
  const steps = file.levels.flatMap(l => l.units.flatMap(u => u.steps))
  for (const s of steps) {
    for (const [i, q] of [...s.exercises.flatMap(x => x.questions), ...s.testQuestions].entries()) {
      const problem = questionProblem(q.type, q.content, q.answer)
      if (problem) throw createError({ statusCode: 400, statusMessage: `“${s.title.uz}”, question ${i + 1}: ${problem}` })
    }
  }
  for (const m of file.levels.flatMap(l => l.mocks)) {
    for (const [i, q] of m.questions.entries()) {
      const problem = mockQuestionProblem(q.type) ?? questionProblem(q.type, q.content, q.answer)
      if (problem) throw createError({ statusCode: 400, statusMessage: `“${m.title.uz}”, question ${i + 1}: ${problem}` })
    }
  }
  const blocks = steps.flatMap(s => s.blocks) as BlockData[]
  const mediaIds = [...new Set(blocks.flatMap(b => ((b.kind === 'video' || b.kind === 'file') && b.mediaId ? [b.mediaId] : [])))]
  const uploads = new Map((mediaIds.length ? await db.select({ id: schema.media.id, kind: schema.media.kind }).from(schema.media).where(inArray(schema.media.id, mediaIds)) : []).map(m => [m.id, m.kind]))
  const keys = new Set((await db.select({ key: schema.media.key }).from(schema.media).where(inArray(schema.media.kind, ['image', 'audio']))).map(m => `/media/${m.key}`))
  const here = (b: BlockData) => (b.kind === 'video' ? b.source !== 'upload' || uploads.get(b.mediaId!) === 'video' : b.kind === 'file' ? uploads.get(b.mediaId) === 'file' : b.kind === 'image' || b.kind === 'audio' ? keys.has(b.url) : true)
  /** An upload's address, when it is here. */
  const upload = <T extends string | null | undefined>(url: T) => (url && keys.has(url) ? url : null)
  // A word that is here already keeps what it has; only a picture or a sentence it lacks is taken from the file.
  if (file.words.length) {
    await db.insert(schema.words).values(file.words.map(w => ({ ...w, image: w.image?.startsWith('/img/words/') ? w.image : upload(w.image) }))).onConflictDoUpdate({
      target: schema.words.key, set: { image: sql`coalesce(${schema.words.image}, excluded.image)`, example: sql`coalesce(${schema.words.example}, excluded.example)` }
    })
  }
  for (const s of steps) {
    for (const x of s.exercises) if (x.game) await assertGame(x.game, file.course.subject)
    for (const b of s.blocks) if (b.kind === 'words') await assertGame({ type: 'words', words: b.words, games: [] }, file.course.subject)
  }
  return db.transaction(async (tx) => {
    const [{ next } = { next: 0 }] = await tx.select({ next: sql<number>`coalesce(max(${schema.courses.position}) + 1, 0)::int` }).from(schema.courses)
    const [course] = await tx.insert(schema.courses).values({ ...file.course, slug: await freeSlug(file.course.title.uz, tx), position: next }).returning({ id: schema.courses.id })
    const courseId = course!.id
    let position = 0
    for (const [i, l] of file.levels.entries()) {
      const [level] = await tx.insert(schema.courseLevels).values({ courseId, title: l.title, grade: l.grade, position: i }).returning({ id: schema.courseLevels.id })
      for (const [k, { questions, ...m }] of l.mocks.entries()) {
        const [made] = await tx.insert(schema.mockTests).values({ ...m, courseId, levelId: level!.id, position: k }).returning({ id: schema.mockTests.id })
        await addMockQuestions(tx, made!.id, questions, userId)
      }
      for (const u of l.units) {
        const [unit] = await tx.insert(schema.units).values({ courseId, levelId: level!.id, title: u.title, emoji: u.emoji, chestCoins: u.chestCoins, hidden: u.hidden, position: position++ }).returning({ id: schema.units.id })
        for (const [k, s] of u.steps.entries()) {
          const own = (s.blocks as BlockData[]).filter(here)
          const [row] = await tx.insert(schema.lessons).values({
            courseId, unitId: unit!.id, kind: s.kind, title: s.title, summary: s.summary, premium: s.premium, testMinutes: s.testMinutes, minutes: s.minutes, position: k,
            durationSec: lessonSeconds(own.map(data => ({ data })))
          }).returning({ id: schema.lessons.id })
          const lessonId = row!.id
          await addQuestions(tx, { lessonId, exerciseId: null }, s.kind === 'test' ? s.testQuestions : [], userId)
          // Blocks and exercises stand in one order.
          let at = 0
          const exercises = s.kind === 'lesson' ? s.exercises : []
          const put = async ({ questions, after: _, ...x }: typeof exercises[number]) => {
            const [made] = await tx.insert(schema.exercises).values({ ...x, material: x.material && { ...x.material, audio: upload(x.material.audio) }, courseId, lessonId, position: at++ }).returning({ id: schema.exercises.id })
            await addQuestions(tx, { lessonId, exerciseId: made!.id }, questions, userId)
          }
          for (const [i, data] of (s.blocks as BlockData[]).entries()) {
            for (const x of exercises.filter(x => x.after === i)) await put(x)
            if (here(data)) await tx.insert(schema.lessonBlocks).values({ lessonId, position: at++, kind: data.kind, data })
          }
          for (const x of exercises.filter(x => x.after === undefined || x.after >= s.blocks.length)) await put(x)
        }
      }
    }
    return { id: courseId, missing: blocks.filter(b => !here(b)).length + steps.flatMap(s => s.exercises).filter(x => x.material?.audio && !upload(x.material.audio)).length }
  })
}
