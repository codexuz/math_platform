import { z } from 'zod'

const Body = z.object({ list: z.string().max(6000), lang: z.enum(LANGS_TAUGHT) })
const MAX = 40

/** Words from a pasted list: the ones in the shared list are found, AI writes the rest. Returns their keys. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { list, lang } = await readValid(event, Body)
  const asked = listedWords(list).slice(0, MAX)
  if (!asked.length) throw createError({ statusCode: 400, statusMessage: 'Write one word on each line.' })
  const pool = await allWords()
  const at = new Map(pool.map(p => [p.forms[lang].toLowerCase(), p.key]))
  const known = asked.flatMap(w => at.get(w.toLowerCase()) ?? [])
  const unknown = asked.filter(w => !at.has(w.toLowerCase()))
  if (!unknown.length) return { keys: known, added: 0, missing: 0 }
  await providerConfig()
  const out = await aiJson<{ words?: unknown }>({ feature: 'course', system: COURSE_SYSTEM, userId: user.id, timeoutMs: 180_000, prompt: wordsPrompt(unknown, lang) })
  const written = await keepWords(toWords(out.words, lang, unknown.length), lang)
  return { keys: [...new Set([...known, ...written])], added: written.length, missing: unknown.length - written.length }
})
