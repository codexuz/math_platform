/** The recorded sounds of the games: right, wrong and the end of a round. */
import { createAudioPlayer, type AudioPlayer } from 'expo-audio'

const FILES = {
  correct: require('../../assets/sounds/correct.mp3'),
  wrong: require('../../assets/sounds/wrong.mp3'),
  game_end: require('../../assets/sounds/game_end.mp3'),
}
const players: Partial<Record<keyof typeof FILES, AudioPlayer>> = {}

export function gameSound(name: keyof typeof FILES) {
  const player = players[name] ??= createAudioPlayer(FILES[name])
  player.volume = 0.6
  void player.seekTo(0).catch(() => {})
  player.play()
}
