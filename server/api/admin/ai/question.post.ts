import { z } from 'zod'
import { QUESTION_TYPES, type QuestionType } from '#shared/utils/bank'

const Body = z.object({
  action: z.enum(['translate', 'solution']),
  type: z.enum(QUESTION_TYPES as [QuestionType, ...QuestionType[]]),
  content: z.record(z.string(), z.any()),
  answer: z.any(),
  /** solution: the language to write it in. translate: the languages to fill (from Uzbek). */
  langs: z.array(z.enum(['uz', 'ru', 'en'])).min(1).max(3)
})

/**
 * Helps in the question editor: translates the Uzbek text into Russian and English, or writes a
 * worked solution. Nothing is saved; the editor shows the result for the admin to check.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const uz = body.content.uz as QuestionText | undefined
  if (!uz?.stem?.trim()) throw createError({ statusCode: 400, statusMessage: 'Write the Uzbek question first.' })
  if (body.action === 'translate') {
    const targets = body.langs.filter(l => l !== 'uz')
    if (!targets.length) throw createError({ statusCode: 400, statusMessage: 'Choose a language to translate into.' })
    const out = await aiJson<Record<string, Record<string, unknown>>>({ feature: 'translate', userId: user.id, system: EDITOR_SYSTEM, prompt: translatePrompt(translatable(uz), targets) })
    const result: Record<string, QuestionText> = {}
    const warnings: string[] = []
    for (const l of targets) {
      const t = mergeTranslation(uz, out[l])
      result[l] = t
      const pairs: [string, string][] = [[uz.stem, t.stem], ...(uz.options ?? []).map((o, i): [string, string] => [o, t.options?.[i] ?? ''])]
      if (pairs.some(([a, b]) => !keptProtected(a, b))) warnings.push(`${l.toUpperCase()}: a formula or picture changed; check it.`)
    }
    return { translations: result, warnings }
  }
  const lang = body.langs[0]!
  const text = (body.content[lang] as QuestionText | undefined)?.stem?.trim() ? body.content[lang] as QuestionText : uz
  const out = await aiJson<{ solution?: string }>({
    feature: 'solution', userId: user.id, system: EDITOR_SYSTEM,
    prompt: solutionPrompt({ type: body.type, text: translatable({ ...text, solution: undefined }), answer: describeAnswer(body.answer as AnswerKey, body.type, text) }, lang)
  })
  if (!out.solution?.trim()) throw createError({ statusCode: 502, statusMessage: 'The model did not write a solution.' })
  return { solution: out.solution.trim().slice(0, 8000) }
})
