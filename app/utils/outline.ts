/** Moves a row of an ordered list before another one, or behind the last (null), with some fields changed. */
export function placeIn<T extends { id: number }>(rows: T[], id: number, before: number | null, change: Partial<T>): T[] {
  const row = rows.find(r => r.id === id)
  if (!row || id === before) return rows
  const rest = rows.filter(r => r.id !== id)
  const at = before === null ? -1 : rest.findIndex(r => r.id === before)
  rest.splice(at < 0 ? rest.length : at, 0, { ...row, ...change })
  return rest
}

/** The row to put `id` before so that it moves one place up (-1) or down (1) among its siblings; undefined at the edge. */
export function neighbour(siblings: { id: number }[], id: number, d: -1 | 1): number | null | undefined {
  const i = siblings.findIndex(r => r.id === id)
  if (i < 0 || i + d < 0 || i + d >= siblings.length) return undefined
  return d < 0 ? siblings[i - 1]!.id : siblings[i + 2]?.id ?? null
}
