/** Says a word or sentence with the phone's own voice for the language, if it has one. */
import * as Speech from 'expo-speech'
import type { Say } from '@site/shared/utils/rounds'

const VOICE = { en: 'en-US', de: 'de-DE', zh: 'zh-CN' } as const

export function speak(say: Say | undefined) {
  if (!say) return
  void Speech.stop()
  Speech.speak(say.text, { language: VOICE[say.lang], rate: 0.85 })
}
export const hush = () => { void Speech.stop() }
