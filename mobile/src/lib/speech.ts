/**
 * Plays the recording of a word or sentence. Nothing speaks without one: a phone's own voice often
 * says foreign words wrong.
 */
import { useSyncExternalStore } from 'react'
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio'
import type { Say } from '@site/shared/utils/rounds'
import { API_URL } from './api'

let player: AudioPlayer | null = null
let playing = false
const watching = new Set<() => void>()
/** Whether something is being heard right now. */
export const usePlaying = () => useSyncExternalStore((f) => { watching.add(f); return () => watching.delete(f) }, () => playing, () => false)

/** `rate` below 1 says it slowly, for hearing each sound. */
export function speak(say: Say | undefined, rate = 1) {
  if (!say?.url) return
  const source = { uri: `${API_URL}${say.url}` }
  if (player) {
    player.replace(source)
  } else {
    // Words are part of the lesson, so they sound with the ringer off too.
    void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {})
    player = createAudioPlayer(source)
    player.shouldCorrectPitch = true
    player.addListener('playbackStatusUpdate', (s) => {
      if (s.playing === playing) return
      playing = s.playing
      watching.forEach(f => f())
    })
  }
  player.setPlaybackRate(rate, 'high')
  player.play()
}
export const hush = () => { player?.pause() }
