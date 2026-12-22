/** Tells the map that a level was saved, so it is up to date before the learner is back on it. */
const listeners = new Set<() => void>()
export const progressed = () => listeners.forEach(f => f())
export function onProgress(f: () => void) {
  listeners.add(f)
  return () => { listeners.delete(f) }
}
