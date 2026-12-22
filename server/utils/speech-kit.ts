/** Pure helpers for recordings, free of Nuxt so tests can import them: tidying a WAV and comparing what was said. */

const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n))

/** The samples of a 16-bit WAV file as one channel, or null when it is not one. */
export function readWav(b: Uint8Array): { samples: Float32Array, rate: number } | null {
  if (b.length < 44 || ascii(b, 0, 4) !== 'RIFF' || ascii(b, 8, 4) !== 'WAVE') return null
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  let at = 12
  let channels = 0
  let rate = 0
  while (at + 8 <= b.length) {
    const id = ascii(b, at, 4)
    // A streamed file says 0 or 0xFFFFFFFF for a length it did not know: then the rest of it is meant.
    const size = v.getUint32(at + 4, true)
    if (id === 'fmt ') {
      channels = v.getUint16(at + 10, true)
      rate = v.getUint32(at + 12, true)
      if (v.getUint16(at + 22, true) !== 16 || !channels || !rate) return null
    } else if (id === 'data') {
      if (!channels) return null
      const from = at + 8
      const bytes = size && from + size <= b.length ? size : b.length - from
      const n = Math.floor(bytes / 2 / channels)
      const samples = new Float32Array(n)
      for (let i = 0; i < n; i++) samples[i] = v.getInt16(from + i * 2 * channels, true) / 32768
      return { samples, rate }
    }
    at += 8 + size + (size % 2)
  }
  return null
}

export function writeWav(samples: Float32Array, rate: number): Uint8Array {
  const out = new Uint8Array(44 + samples.length * 2)
  const v = new DataView(out.buffer)
  const put = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  put(0, 'RIFF')
  v.setUint32(4, 36 + samples.length * 2, true)
  put(8, 'WAVEfmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, rate, true)
  v.setUint32(28, rate * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  put(36, 'data')
  v.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, samples[i]!)) * 32767), true)
  return out
}

/** What counts as sound, against the loudest moment: low, so a soft first "sh" or "f" is not cut off. */
const QUIET = 0.005
/**
 * A recording ready for a lesson: one channel at 24 kHz at most, without the silence around it, every
 * one about as loud as the others. Null when nothing is said in it.
 */
export function tidyWav(bytes: Uint8Array): Uint8Array | null {
  const wav = readWav(bytes)
  if (!wav) return null
  let { samples, rate } = wav
  if (rate === 48000 || rate === 44100) {
    const half = new Float32Array(samples.length >> 1)
    for (let i = 0; i < half.length; i++) half[i] = (samples[i * 2]! + samples[i * 2 + 1]!) / 2
    samples = half
    rate /= 2
  }
  const peak = samples.reduce((m, s) => Math.max(m, Math.abs(s)), 0)
  if (peak < 0.01) return null
  let from = 0
  let to = samples.length - 1
  while (Math.abs(samples[from]!) < peak * QUIET) from++
  while (Math.abs(samples[to]!) < peak * QUIET) to--
  const cut = samples.slice(Math.max(0, from - Math.round(rate * 0.1)), Math.min(samples.length, to + Math.round(rate * 0.15)))
  const gain = Math.min(8, 0.85 / peak)
  // A short pause first: phones drop the first moment of a sound. A fade keeps both ends from clicking.
  const lead = Math.round(rate * 0.06)
  const fade = Math.round(rate * 0.004)
  const out = new Float32Array(lead + cut.length)
  for (let i = 0; i < cut.length; i++) out[lead + i] = cut[i]! * gain * Math.min(1, (i + 1) / fade, (cut.length - i) / fade)
  return writeWav(out, rate)
}

const spoken = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '')
/** Whether a model that says what it read out read the text, and nothing else. */
export const saidRight = (text: string, transcript: string | undefined) => spoken(text) === spoken(transcript ?? '')
