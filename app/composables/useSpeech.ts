/**
 * Plays the recording of a word or sentence. Nothing speaks without one: a device's own voice often
 * says foreign words wrong. One player is kept, since phones let a page play on its own only through
 * a player the learner has started before.
 */
let player: HTMLAudioElement | null = null

export function useSpeech() {
  function speak(say: Say | undefined) {
    if (!import.meta.client || !say?.url) return
    player ??= new Audio()
    player.src = say.url
    player.play().catch(() => {})
  }
  const hush = () => player?.pause()
  return { speak, hush }
}
