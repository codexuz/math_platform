import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

export default defineEventHandler((event) => {
  const { lang } = Query.parse(getQuery(event))
  return DEMO_QUESTIONS.map(q => publicQuestion(q, lang))
})
