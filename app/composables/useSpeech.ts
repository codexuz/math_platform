/**
 * Plays the recording of a word or sentence. Nothing speaks without one: a device's own voice often
 * says foreign words wrong. One player is kept, since phones let a page play on its own only through
 * a player the learner has started before.
 */
let player: HTMLAudioElement | null = null
const playing = ref(false)

export function useSpeech() {
  /** `rate` below 1 says it slowly, for hearing each sound. */
  function speak(say: Say | undefined, rate = 1) {
    if (!import.meta.client || !say?.url) return
    if (!player) {
      player = new Audio()
      player.onplaying = () => { playing.value = true }
      player.onended = player.onpause = () => { playing.value = false }
    }
    player.src = say.url
    player.playbackRate = rate
    player.play().catch(() => {})
  }
  const hush = () => player?.pause()
  return { speak, hush, playing: readonly(playing) }
}
