/** The voices that can read a language, for a menu. Asked once for each language. */
export interface VoiceChoice { ref: VoiceRef, service: SpeechService, name: string }
export const useVoices = (lang: TaughtLang) => useFetch<{ voices: VoiceChoice[], usual: VoiceRef | null }>('/api/admin/speech/voices', { key: `voices-${lang}`, query: { lang }, lazy: true, default: () => ({ voices: [], usual: null }) })
export interface VoiceItem { label: string, value?: VoiceRef, type?: 'label' }
export const voiceItems = (voices: VoiceChoice[]): VoiceItem[][] => SPEECH_SERVICES.map(s => voices.filter(v => v.service === s)).filter(g => g.length).map(g => [{ type: 'label', label: SERVICE_NAMES[g[0]!.service] }, ...g.map(v => ({ label: v.name, value: v.ref }))])
/** A voice as the admin names it: "Emma (British), EasyVoice". */
export function voiceName(ref: string | null, voices: VoiceChoice[] = []) {
  if (!ref) return 'No voice'
  if (ref === 'upload') return 'Your recording'
  const { service, id } = splitVoice(ref as VoiceRef)
  return `${voices.find(v => v.ref === ref)?.name ?? (service === 'easyvoice' ? Object.values(EASYVOICE_VOICES).flat().find(v => v.id === id)?.name : null) ?? plainName(id)}, ${SERVICE_NAMES[service]}`
}
