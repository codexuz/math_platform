/** Random numbers from a seed, so the generated questions are the same on every run. */
export type Rng = { int: (a: number, b: number) => number, pick: <T>(xs: T[]) => T, shuffle: <T>(xs: T[]) => T[] }

export function rng(seed: number): Rng {
  let s = seed >>> 0
  const next = () => {
    s = (s + 0x6D2B79F5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1))
  return {
    int,
    pick: xs => xs[int(0, xs.length - 1)]!,
    shuffle: (xs) => {
      const a = [...xs]
      for (let i = a.length - 1; i > 0; i--) {
        const j = int(0, i);
        [a[i], a[j]] = [a[j]!, a[i]!]
      }
      return a
    }
  }
}
