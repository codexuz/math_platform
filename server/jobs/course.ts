import { eq } from 'drizzle-orm'

export interface AiCourse extends Record<string, unknown> {
  courseId: number
  steps: { id: number, lecture: boolean, exercises: boolean, questions: number }[]
  instructions?: string
  /** Steps finished before the job was cut off; they are not written twice. */
  done?: number[]
}

const AT_ONCE = 3

/**
 * Writes the content of a course's steps with the active AI model: the lecture, the games with their
 * words, and questions that a second pass solved the same way. It only ever adds to a step, as
 * drafts, and a step that fails is reported while the others go on.
 */
export const aiCourse = defineJob<AiCourse>('ai.course', async ({ id: jobId, data, progress }) => {
  const db = useDb()
  const { model } = await providerConfig()
  const topicId = await courseTopic(data.courseId)
  const done = [...(data.done ?? [])]
  const failed: { id: number, reason: string }[] = []
  let questions = 0
  const left = data.steps.filter(s => !done.includes(s.id))
  for (let i = 0; i < left.length; i += AT_ONCE) {
    await Promise.all(left.slice(i, i + AT_ONCE).map(async (step) => {
      try {
        questions += await writeStep(step, { topicId, model, instructions: data.instructions ?? '' })
        done.push(step.id)
      } catch (e) {
        failed.push({ id: step.id, reason: (e instanceof Error ? e.message : String(e)).slice(0, 300) })
      }
    }))
    await db.update(schema.jobs).set({ data: { ...data, done } }).where(eq(schema.jobs.id, jobId))
    await progress(((done.length + failed.length) / data.steps.length) * 99)
    // With nothing written so far the provider itself is the likely problem: no point in going on.
    if (!done.length && failed.length >= AT_ONCE) break
  }
  if (!done.length) throw new Error(failed[0]?.reason ?? 'Nothing could be written.')
  return { done, failed, questions, model }
})

async function writeStep(ask: AiCourse['steps'][number], o: { topicId: number, model: string, instructions: string }) {
  const row = await stepPlaceInCourse(ask.id)
  if (!row) throw new Error('The step was deleted.')
  const { step, subject } = row
  const out = await aiJson<Record<string, unknown>>({ feature: 'course', system: COURSE_SYSTEM, timeoutMs: 240_000, prompt: await stepRequest(row, { ...ask, instructions: o.instructions }) })
  const good = await checkedQuestions(out.questions, ask.questions)

  const lecture = ask.lecture && step.kind === 'lesson' ? toLecture(out.lecture) : null
  const activities: Activity[] = []
  if (ask.exercises && step.kind === 'lesson') {
    if (isTaughtLang(subject)) {
      const words = await keepWords(toWords(out.words, subject), subject)
      if (words.length >= 2) activities.push({ type: 'words', words, games: WORD_GAMES })
      const sentences = toSentences(out.sentences)
      if (sentences) activities.push(sentences)
    } else {
      activities.push(...toGames(out.games))
    }
  }
  const usable = activities.filter(a => ActivityBody.safeParse(a).success)
  if (!lecture && !usable.length && !good.length) throw new Error('The model sent nothing usable. Try again, or say more about the lesson.')

  await useDb().transaction(async (tx) => {
    // The step as it is now: someone may have worked on it while the model was writing.
    const [now] = await tx.select().from(schema.lessons).where(eq(schema.lessons.id, step.id)).for('update')
    if (!now) throw new Error('The step was deleted.')
    const ids: number[] = []
    for (const q of good) {
      const [added] = await tx.insert(schema.questions).values({ topicId: o.topicId, type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty, exams: [], source: `AI · ${o.model}`, status: 'draft' }).returning({ id: schema.questions.id })
      ids.push(added!.id)
    }
    const slot = now.kind === 'test' ? 'testQuestionIds' as const : 'questionIds' as const
    await tx.update(schema.lessons).set({
      [slot]: [...now[slot], ...ids].slice(0, LESSON_PROBLEMS_MAX),
      ...(usable.length ? { game: specOf([...activitiesOf(now.game), ...usable].slice(0, ACTIVITIES_MAX)) } : {}),
      // What a person has not read yet is not shown to children.
      status: 'draft', updatedAt: new Date()
    }).where(eq(schema.lessons.id, step.id))
    if (lecture) {
      const blocks = await tx.select({ position: schema.lessonBlocks.position }).from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, step.id))
      await tx.insert(schema.lessonBlocks).values({ lessonId: step.id, kind: 'text', data: { kind: 'text', body: lecture }, position: Math.max(-1, ...blocks.map(b => b.position)) + 1 })
    }
  })
  return good.length
}
