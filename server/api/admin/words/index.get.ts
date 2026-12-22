import { z } from 'zod'

const Query = z.object({ lang: LangCode.optional() })

/** Every word the language courses share; with a language, also the address of its recording there. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { lang } = queryValid(event, Query)
  const words = (await allWords()).map(w => ({ ...w, say: { text: lang ? wordText(w, lang) : '', lang: lang ?? '' } as Say }))
  if (lang) await withSpeech(words.map(w => w.say))
  return words
})
