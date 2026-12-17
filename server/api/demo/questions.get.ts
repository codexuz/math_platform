import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz'), exam: z.string().max(10).optional() })

export default defineEventHandler((event) => {
  const { lang, exam } = Query.parse(getQuery(event))
  return DEMO_QUESTIONS.filter(q => !exam || q.exam === exam).map(q => publicQuestion(q, lang))
})
