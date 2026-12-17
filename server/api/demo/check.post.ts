import { z } from 'zod'

const Body = z.object({
  id: z.string().max(40),
  given: z.string().max(200),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
})

/** Marks one sample question. The answer and the worked solution are only sent after an attempt. */
export default defineEventHandler(async (event) => {
  const { id, given, lang } = Body.parse(await readBody(event))
  const q = DEMO_QUESTIONS.find(x => x.id === id)
  if (!q) throw createError({ statusCode: 404, statusMessage: 'No such question' })
  return { correct: checkAnswer(q.answer, given), answer: q.shown, solution: pick(q.solution, lang), key: q.answer.kind === 'choice' ? q.answer.value : null }
})
