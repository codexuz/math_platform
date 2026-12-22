/**
 * The services that record words, and the voices known for each language. A voice is named
 * "service:voice". The site offers more Speechify voices than these: it asks Speechify for its list.
 */
export const SPEECH_SERVICES = ['easyvoice', 'speechify', 'openai'] as const
export type SpeechService = typeof SPEECH_SERVICES[number]
export const SERVICE_NAMES: Record<SpeechService, string> = { easyvoice: 'EasyVoice', speechify: 'Speechify', openai: 'OpenAI' }
export interface Voice { id: string, name: string, /** Needs a paid plan of the service. */ paid?: true }

const easy = (ids: string, paid?: true): Voice[] => ids.split(' ').map((id) => {
  const n = id.slice(id.indexOf('_') + 1)
  return { id, name: `${n[0]!.toUpperCase()}${n.slice(1)}${id.startsWith('b') ? ' (British)' : id.startsWith('a') && !id.startsWith('ar') ? ' (American)' : ''}`, ...(paid ? { paid } : {}) }
})
export const EASYVOICE_VOICES: Record<string, Voice[]> = {
  en: easy('bf_emma af_heart af_bella bm_daniel am_michael af_aoede af_nova af_sky am_adam am_eric'),
  ar: easy('ar_f1 ar_m1').map((v, i) => ({ ...v, name: i ? 'Man' : 'Woman' })),
  id: easy('id_f1 id_m1').map((v, i) => ({ ...v, name: i ? 'Man' : 'Woman' })),
  es: easy('ef_dora em_alex', true),
  fr: easy('ff_siwis', true),
  hi: easy('hf_alpha hm_omega', true),
  it: easy('if_sara im_nicola', true),
  ja: easy('jf_alpha jm_kumo', true),
  pt: easy('pf_dora pm_alex', true)
}
/** Speechify's voice for each language, native to it. */
export const SPEECHIFY_VOICES: Record<string, string> = {
  ar: 'aseel', cs: 'zora', da: 'cecilie', de: 'runa-agent', el: 'myrto', en: 'beatrice_32', es: 'vega', fa: 'taraneh', fi: 'tuuli', fr: 'isabelle-agent', he: 'inbar', hi: 'mihika',
  hr: 'zrinka', hu: 'eszter', id: 'laras', it: 'benedetta-agent', ja: 'tsumugi', ka: 'tamta', kk: 'tomiris', ko: 'da-on', ms: 'melur', nl: 'fennaa', no: 'frida', pl: 'iga', pt: 'madalena',
  ro: 'viorica', ru: 'vasilisa', sk: 'viktria', sv: 'signe', th: 'kanya', tr: 'elif', uk: 'zoriana', ur: 'naureen', vi: 'thanh-diep', zh: 'tinglan'
}
/** OpenAI's voices read any language. */
export const OPENAI_VOICES: Voice[] = ['cedar', 'marin', 'coral', 'nova', 'sage'].map(id => ({ id, name: `${id[0]!.toUpperCase()}${id.slice(1)}` }))

export type VoiceRef = `${SpeechService}:${string}`
export const isVoiceRef = (s: string): s is VoiceRef => /^(easyvoice|speechify|openai):[\w-]{1,60}$/.test(s)
export function splitVoice(ref: VoiceRef): { service: SpeechService, id: string } {
  const at = ref.indexOf(':')
  return { service: ref.slice(0, at) as SpeechService, id: ref.slice(at + 1) }
}
/** A voice's id as a name: "runa-agent" is Runa. */
export function plainName(id: string) {
  const plain = id.replace(/[-_](agent|\d+)$/, '')
  return `${plain[0]?.toUpperCase()}${plain.slice(1)}`
}
/** The voice a language gets when nobody chose one, from the services that are set up; null when none speaks it. */
export function usualVoice(lang: string, ready: Record<SpeechService, boolean>): VoiceRef | null {
  const free = EASYVOICE_VOICES[lang]?.find(v => !v.paid)
  if (ready.easyvoice && free) return `easyvoice:${free.id}`
  if (ready.speechify && SPEECHIFY_VOICES[lang]) return `speechify:${SPEECHIFY_VOICES[lang]}`
  return ready.openai ? `openai:${OPENAI_VOICES[0]!.id}` : null
}
