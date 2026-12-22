import { z } from 'zod'

const Query = z.object({ lang: LangCode })

/** The voices that can read a language, from the services that are set up. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { lang } = queryValid(event, Query)
  const { ready, voiceOf } = await speechSetup()
  const voices: { ref: VoiceRef, service: SpeechService, name: string }[] = []
  if (ready.easyvoice) voices.push(...(EASYVOICE_VOICES[lang] ?? []).map(v => ({ ref: `easyvoice:${v.id}` as const, service: 'easyvoice' as const, name: `${v.name}${v.paid ? ' · paid plan' : ''}` })))
  if (ready.speechify) {
    // Without its list, the usual voice can still be chosen.
    const list = await speechifyVoices().catch(() => SPEECHIFY_VOICES[lang] ? [{ id: SPEECHIFY_VOICES[lang], name: plainName(SPEECHIFY_VOICES[lang]), lang }] : [])
    voices.push(...list.filter(v => v.lang === lang).map(v => ({ ref: `speechify:${v.id}` as const, service: 'speechify' as const, name: v.name })))
  }
  if (ready.openai) voices.push(...OPENAI_VOICES.map(v => ({ ref: `openai:${v.id}` as const, service: 'openai' as const, name: v.name })))
  return { voices, usual: voiceOf(lang) }
})
