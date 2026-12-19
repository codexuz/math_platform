import { z } from 'zod'

const Body = z.object({ attemptId: z.number().int().positive(), questionId: z.number().int().positive(), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/**
 * Explains a mistake on a finished paper in the student's language, with the active AI model.
 * Students get a few a day (admin → AI); only questions they got wrong can be explained.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { attemptId, questionId, lang } = await readValid(event, Body)
  const s = await aiSettings()
  if (!s.provider || !s.explain.enabled) throw createError({ statusCode: 403, statusMessage: 'ai_off' })
  limit(`explain:${user.id}`, 6, 60_000)
  const used = await aiUsedToday(user.id, 'explain')
  if (used >= s.explain.dailyLimit) throw createError({ statusCode: 429, statusMessage: 'daily_limit' })
  const attempt = await ownAttempt(user.id, attemptId)
  if (!attempt.finishedAt || !attempt.questionIds.includes(questionId)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  // A topic's test is done without help, AI included.
  if (attempt.lessonId && attempt.mode === 'mock') throw createError({ statusCode: 403, statusMessage: 'ai_off' })
  const [q] = await questionsByIds([questionId])
  const a = (await attemptAnswers(attempt.id)).find(x => x.questionId === questionId)
  if (!q || a?.correct) throw createError({ statusCode: 400, statusMessage: 'only_wrong' })
  const text = pickLang(q.content, lang)
  const out = await aiJson<{ explanation?: string }>({
    feature: 'explain', userId: user.id, timeoutMs: 45_000, system: EDITOR_SYSTEM,
    prompt: explainPrompt({ text: translatable({ ...text, solution: undefined }), right: describeAnswer(q.answer, q.type, text), given: describeGiven(a?.given, q.type) }, lang)
  })
  if (!out.explanation?.trim()) throw createError({ statusCode: 502, statusMessage: 'empty' })
  return { explanation: out.explanation.trim().slice(0, 3000), left: Math.max(0, s.explain.dailyLimit - used - 1) }
})
