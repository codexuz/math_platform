import { z } from 'zod'

const Service = z.object({ /** A new key; left out or empty keeps the saved one. */ apiKey: z.string().trim().max(500).optional(), clearKey: z.boolean().optional() }).default({})
const Body = z.object({ easyvoice: Service, speechify: Service, /** The voice of a language; null goes back to the usual one. */ voices: z.record(LangCode, z.string().refine(isVoiceRef, 'An unknown voice').nullable()).default({}) })

/** Saves the voice services' keys (encrypted) and the voices. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const old = await speechSettings()
  const keyOf = (p: z.output<typeof Service>, prev?: Sealed) => (p.clearKey ? undefined : p.apiKey ? seal(p.apiKey) : prev)
  const voices = Object.fromEntries(Object.entries({ ...old.voices, ...body.voices }).filter(([, v]) => v)) as SpeechSettings['voices']
  await setSetting('speech', { easyvoice: { apiKey: keyOf(body.easyvoice, old.easyvoice.apiKey) }, speechify: { apiKey: keyOf(body.speechify, old.speechify.apiKey) }, voices } satisfies SpeechSettings, user.id)
  forgetVoices()
  await queueSpeech()
  return { ok: true }
})
