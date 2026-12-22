/** Says a word or sentence with the device's own voice for the language, if it has one. */
const VOICE: Record<TaughtLang, string> = { en: 'en-US', de: 'de-DE', zh: 'zh-CN' }

export function useSpeech() {
  const on = () => import.meta.client && 'speechSynthesis' in window
  function speak(say: Say | undefined) {
    if (!say || !on()) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(say.text)
    u.lang = VOICE[say.lang]
    u.rate = 0.85
    const voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(say.lang))
    if (voice) u.voice = voice
    speechSynthesis.speak(u)
  }
  const hush = () => { if (on()) speechSynthesis.cancel() }
  return { speak, hush }
}
