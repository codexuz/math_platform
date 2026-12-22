/**
 * Plays the recording of a word or sentence. Nothing speaks without one: a phone's own voice often
 * says foreign words wrong.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio'
import type { Say } from '@site/shared/utils/rounds'
import { API_URL } from './api'

let player: AudioPlayer | null = null

export function speak(say: Say | undefined) {
  if (!say?.url) return
  const source = { uri: `${API_URL}${say.url}` }
  if (player) {
    player.replace(source)
  } else {
    // Words are part of the lesson, so they sound with the ringer off too.
    void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {})
    player = createAudioPlayer(source)
  }
  player.play()
}
export const hush = () => { player?.pause() }
