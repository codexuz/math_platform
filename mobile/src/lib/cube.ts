/**
 * The cube that stories turn on. Each story is a face; `turn` says how far a face is from the front, in
 * quarter turns: 0 the front, 1 the right face, -1 the left one. React Native cannot move a view towards the
 * eye, so the depth of the turning face is worked into its size, which gives the same picture.
 */
export interface Face { x: number, angle: number, scale: number }

/** The eye's distance from the front face. */
export const eye = (width: number) => width * 2.6

/**
 * `pivot`: Android draws the perspective of a view around the view's own middle and moves it afterwards, so
 * there the place is worked out from the edge the two faces share.
 */
export function faceOf(turn: number, width: number, pivot: boolean): Face {
  'worklet'
  const half = width / 2
  const d = width * 2.6
  const angle = Math.max(-1, Math.min(1, turn)) * Math.PI / 2
  const sin = Math.sin(angle)
  const scale = 1 / (1 + half * (1 - Math.cos(angle)) / d)
  const x = scale * half * sin
  if (!pivot) return { x, angle, scale }
  const edge = turn > 0 ? -half : half
  return { x: x / (1 + scale * edge * sin / d), angle, scale }
}

/** How dark a face is as it turns away from the light, 0 to 1. */
export function shadeOf(turn: number): number {
  'worklet'
  return Math.min(1, Math.abs(turn)) * 0.6
}
