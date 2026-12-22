/**
 * Where things stand on an island. Everything is worked out from the number of levels and the
 * width, so the list knows each island's height before drawing it, and the teacher's 30-topic
 * units and the games' five-level ones use the same drawing.
 */
export const NODE = 68
const ROW = 118
const TOP = 156
const BOTTOM = 40
/** Sea between two islands. */
export const GAP = 56

/** Heights of an island with `levels` levels and its chest. */
export const islandHeight = (levels: number) => TOP + (levels + 1) * ROW + BOTTOM
export const rowY = (i: number) => TOP + i * ROW + NODE / 2

/** Middle of the i-th node: the path winds from side to side. */
export function nodeAt(i: number, seed: number, width: number) {
  const swing = Math.min(96, width * 0.22)
  return { x: width / 2 + Math.sin(i * 1.15 + seed * 1.7) * swing, y: rowY(i) }
}

/** A closed, smooth shape around the island, `inset` px inside its edge. */
export function blob(width: number, height: number, seed: number, inset: number) {
  const pts: [number, number][] = []
  const n = Math.max(3, Math.round(height / 130))
  const side = (k: number, dir: 1 | -1): [number, number] => {
    const wobble = Math.sin(k * 2.1 + seed * 3.3 + (dir === 1 ? 0 : 1.6)) * width * 0.028
    return [width / 2 + dir * (width * 0.455 - inset + wobble), 0]
  }
  const top = inset
  const bottom = height - inset
  pts.push([width * 0.32, top + 6], [width * 0.68, top])
  for (let k = 0; k <= n; k++) pts.push([side(k, 1)[0], top + 66 + ((bottom - top - 132) * k) / n])
  pts.push([width * 0.68, bottom], [width * 0.32, bottom - 6])
  for (let k = n; k >= 0; k--) pts.push([side(k, -1)[0], top + 66 + ((bottom - top - 132) * k) / n])
  return smooth(pts, true)
}

/** The path through the nodes. */
export const trail = (count: number, seed: number, width: number) => smooth(Array.from({ length: count }, (_, i) => {
  const { x, y } = nodeAt(i, seed, width)
  return [x, y] as [number, number]
}), false)

/** Catmull-Rom through the points, as an SVG path. */
function smooth(p: [number, number][], closed: boolean) {
  const at = (i: number) => (closed ? p[(i + p.length) % p.length]! : p[Math.min(p.length - 1, Math.max(0, i))]!)
  const f = (n: number) => n.toFixed(1)
  let d = `M${f(p[0]![0])} ${f(p[0]![1])}`
  for (let i = 0; i < (closed ? p.length : p.length - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }
  return closed ? `${d}Z` : d
}
