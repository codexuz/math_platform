import { and, asc, eq, inArray } from 'drizzle-orm'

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
  const db = useDb()
  const [row] = await db.select({ step: schema.lessons, unit: schema.units.title, level: schema.courseLevels.title, course: schema.courses.title, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId)).innerJoin(schema.courseLevels, eq(schema.courseLevels.id, schema.units.levelId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, ask.id))
  if (!row) throw new Error('The step was deleted.')
  const { step, subject } = row
  const mates = await db.select({ title: schema.lessons.title, summary: schema.lessons.summary }).from(schema.lessons)
    .where(and(eq(schema.lessons.unitId, step.unitId), eq(schema.lessons.kind, 'lesson'))).orderBy(asc(schema.lessons.position), asc(schema.lessons.id))
  const own = step.kind === 'test' ? step.testQuestionIds : step.questionIds
  const have = own.length ? await db.select({ content: schema.questions.content }).from(schema.questions).where(inArray(schema.questions.id, own)) : []
  const say = (t: Localized | null) => t?.en || t?.uz || ''
  const out = await aiJson<Record<string, unknown>>({
    feature: 'course', system: COURSE_SYSTEM, timeoutMs: 240_000,
    prompt: stepPrompt({
      subject, course: say(row.course), level: say(row.level), unit: say(row.unit), title: say(step.title), summary: say(step.summary),
      unitLessons: mates.map(m => [say(m.title), say(m.summary)].filter(Boolean).join(' (') + (m.summary ? ')' : '')),
      instructions: o.instructions, lecture: ask.lecture && step.kind === 'lesson', exercises: ask.exercises && step.kind === 'lesson', questions: ask.questions,
      avoid: have.map(q => q.content.uz.stem.replace(/\s+/g, ' ').slice(0, 120))
    })
  })

  // Questions: kept only when a second pass, which does not see the key, finds the same answer.
  const drafts = (Array.isArray(out.questions) ? out.questions : []).slice(0, ask.questions).map(toQuestion).filter((q): q is DraftQuestion => typeof q !== 'string').map(q => shuffled(q, Math.random))
  const good: DraftQuestion[] = []
  await Promise.all((['single', 'number'] as const).map(async (type) => {
    const batch = drafts.filter(q => q.type === type)
    if (!batch.length) return
    const check = await aiJson<{ answers?: unknown[] }>({ feature: 'course', system: EDITOR_SYSTEM, timeoutMs: 180_000, prompt: verifyPrompt(batch, type) })
    good.push(...batch.filter((q, i) => sameAnswer(q.answer, check.answers?.[i])))
  }))
  good.sort((a, b) => drafts.indexOf(a) - drafts.indexOf(b))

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

  await db.transaction(async (tx) => {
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

/** Adds the new words to the shared list and fills forms that were missing; what is there stays. Returns their keys. */
async function keepWords(words: Word[], lang: TaughtLang) {
  if (!words.length) return []
  const db = useDb()
  await db.insert(schema.words).values(words).onConflictDoNothing()
  const rows = await db.select().from(schema.words).where(inArray(schema.words.key, words.map(w => w.key)))
  for (const row of rows) {
    const w = words.find(x => x.key === row.key)!
    if (!row.forms[lang]) await db.update(schema.words).set({ forms: { ...row.forms, [lang]: w.forms[lang] }, ...(lang === 'de' ? { article: w.article } : lang === 'zh' ? { pinyin: w.pinyin } : {}) }).where(eq(schema.words.id, row.id))
  }
  return words.map(w => w.key)
}
