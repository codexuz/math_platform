import { z } from 'zod'

const Body = z.object({ ids: z.array(z.number().int().positive()).max(200), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** Questions as students see them, with the answer key, for previewing a test in the builder. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { ids, lang } = await readValid(event, Body)
  const qs = await questionsByIds(ids)
  return qs.map((q) => {
    const a = q.answer
    const key = a.kind === 'choice' || a.kind === 'choices' ? a.value : null
    return { question: toPublic(q, lang), key, answer: describeAnswer(a, q.type, pickLang(q.content, lang)), difficulty: q.difficulty }
  })
})
