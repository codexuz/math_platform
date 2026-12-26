/**
 * Short sounds made with the Web Audio API (no files): right, wrong, a combo, coins and the
 * lesson fanfare. Students can turn them off in settings; the choice is kept on the device.
 */
type Sound = 'right' | 'wrong' | 'combo' | 'coin' | 'tick' | 'finish'

const NOTES: Record<Sound, { f: number, at: number, len: number, type?: OscillatorType }[]> = {
  right: [{ f: 660, at: 0, len: 0.09 }, { f: 990, at: 0.08, len: 0.16 }],
  wrong: [{ f: 220, at: 0, len: 0.12, type: 'square' }, { f: 165, at: 0.1, len: 0.2, type: 'square' }],
  combo: [{ f: 784, at: 0, len: 0.08 }, { f: 988, at: 0.07, len: 0.08 }, { f: 1319, at: 0.14, len: 0.18 }],
  tick: [{ f: 880, at: 0, len: 0.05 }],
  coin: [{ f: 1175, at: 0, len: 0.07 }, { f: 1568, at: 0.06, len: 0.14 }],
  finish: [{ f: 523, at: 0, len: 0.12 }, { f: 659, at: 0.12, len: 0.12 }, { f: 784, at: 0.24, len: 0.12 }, { f: 1047, at: 0.36, len: 0.35 }]
}

let ctx: AudioContext | null = null

export function useSfx() {
  const on = useState('sfx-on', () => true)
  if (import.meta.client && !useState('sfx-read').value) {
    useState('sfx-read').value = true
    try {
      on.value = localStorage.getItem('sfx') !== 'off'
    } catch { /* storage blocked: keep sounds on */ }
  }
  function set(v: boolean) {
    on.value = v
    try {
      localStorage.setItem('sfx', v ? 'on' : 'off')
    } catch { /* storage blocked */ }
  }
  function play(sound: Sound) {
    if (!import.meta.client || !on.value) return
    try {
      ctx ??= new AudioContext()
      const now = ctx.currentTime
      for (const n of NOTES[sound]) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = n.type ?? 'triangle'
        osc.frequency.value = n.f
        gain.gain.setValueAtTime(0.0001, now + n.at)
        gain.gain.exponentialRampToValueAtTime(n.type === 'square' ? 0.05 : 0.18, now + n.at + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.at + n.len)
        osc.connect(gain).connect(ctx.destination)
        osc.start(now + n.at)
        osc.stop(now + n.at + n.len + 0.02)
      }
    } catch { /* audio unavailable */ }
  }
  return { on, set, play }
}

const clips: Partial<Record<GameSound, HTMLAudioElement>> = {}
type GameSound = 'correct' | 'wrong' | 'game_end'
/** The recorded sounds of the games, off together with the other sounds. */
export function useGameSound() {
  const { on } = useSfx()
  return (sound: GameSound) => {
    if (!import.meta.client || !on.value) return
    const clip = clips[sound] ??= new Audio(`/sounds/${sound}.mp3`)
    clip.volume = 0.6
    clip.currentTime = 0
    clip.play().catch(() => { /* sound not allowed yet */ })
  }
}

/** A burst of confetti in the brand colours (skipped when motion is reduced). */
export async function celebrate() {
  if (!import.meta.client || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { default: confetti } = await import('canvas-confetti')
  const colors = ['#1e90ff', '#ffc531', '#0bc270', '#ff7a1a', '#ffffff']
  confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 }, colors, disableForReducedMotion: true })
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.6 }, colors }), 180)
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.6 }, colors }), 300)
}
