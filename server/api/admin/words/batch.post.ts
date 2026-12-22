import { z } from 'zod'

const Body = z.object({ lang: LangCode, words: z.array(z.object({ key: z.string().max(40).nullable(), word: WordFields })).min(1).max(WORDS_AT_ONCE) })

/** Adds the words a teacher kept from a draft to the shared list. Returns the key of each. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { lang, words } = await readValid(event, Body)
  const bare = words.find(w => !w.word.forms[lang])
  if (bare) throw createError({ statusCode: 400, statusMessage: `“${bare.word.forms.uz}” has no ${languageOf(lang).name} word.` })
  const keys = await saveWords(words, lang)
  await queueSpeech()
  return { keys }
})
