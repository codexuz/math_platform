import { and, eq } from 'drizzle-orm'

/**
 * Reads the written answers of a try with the active AI model: marks them (an exercise set to "AI
 * marks") or leaves a suggestion for the teacher. The model gets the task, the rubric and the text
 * alone, never who wrote it. When it fails, the work simply waits for the teacher.
 */
export const aiMark = defineJob<{ attemptId: number }>('ai.mark', async ({ data }) => {
  const [attempt] = await useDb().select().from(schema.attempts).where(eq(schema.attempts.id, data.attemptId))
  const x = attempt && await exerciseOf(attempt)
  if (!attempt || !x) return { marked: 0 }
  const [questions, answers, [user]] = await Promise.all([
    attemptQuestions(attempt), attemptAnswers(attempt.id),
    useDb().select({ locale: schema.users.locale }).from(schema.users).where(eq(schema.users.id, attempt.userId))
  ])
  const lang = user?.locale ?? 'uz'
  const marks: { questionId: number, share: number, feedback: string }[] = []
  for (const a of answers.filter(a => !a.marked && !a.suggestion)) {
    const q = questions.find(q => q.id === a.questionId)
    if (!q || q.answer.kind !== 'essay' || typeof a.given !== 'string') continue
    const text = pickLang(q.content, lang)
    const out = await aiJson<{ percent?: unknown, feedback?: unknown }>({
      feature: 'mark', system: EDITOR_SYSTEM,
      prompt: markPrompt({ task: text.stem, passage: x.material?.passage ? pickLang(x.material.passage, lang) : null, rubric: q.answer.rubric ?? '', min: q.answer.min, written: a.given, lang })
    })
    const percent = Math.round(Number(out.percent))
    if (!Number.isFinite(percent)) throw new Error('The model sent no mark.')
    marks.push({ questionId: q.id, share: Math.max(0, Math.min(100, percent)) / 100, feedback: String(out.feedback ?? '').trim().slice(0, 1500) })
  }
  if (x.settings.marking === 'ai') await markWritten(attempt.id, marks)
  else for (const m of marks) await useDb().update(schema.answers).set({ suggestion: { share: m.share, feedback: m.feedback } }).where(and(eq(schema.answers.attemptId, attempt.id), eq(schema.answers.questionId, m.questionId), eq(schema.answers.marked, false)))
  return { marked: marks.length }
})
