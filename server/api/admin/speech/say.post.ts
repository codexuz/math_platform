import { z } from 'zod'

const Body = z.object({ lang: LangCode, text: z.string().trim().min(1).max(200), voice: z.string().refine(isVoiceRef, 'An unknown voice').optional(), /** Keep it as the recording of the text. */ keep: z.boolean().default(false) })

/** Reads a text with a voice: only to listen to, or as its new recording. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { lang, text, voice, keep } = await readValid(event, Body)
  const ref = voice ?? (await speechSetup()).voiceOf(lang)
  if (!ref) throw createError({ statusCode: 400, statusMessage: 'No voice is set up. Enter a key in admin → AI.' })
  let wav: Uint8Array
  try {
    wav = await speak(text, lang, ref, user.id)
  } catch (e) {
    throw createError({ statusCode: 502, statusMessage: (e instanceof Error ? e.message : 'The voice did not answer.').slice(0, 300) })
  }
  return { url: keep ? await keepSpeech(lang, text, wav, { mime: 'audio/wav', ext: 'wav' }, ref) : `data:audio/wav;base64,${Buffer.from(wav).toString('base64')}` }
})
