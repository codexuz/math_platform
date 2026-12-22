/** How learners do in a course, for the builder's Results: worked out from what each finished. Covered by tests/report.test.ts. */
import type { StepKind } from './path'

export interface ReportStep { id: number, kind: StepKind, /** Has games to play. */ games: boolean, /** Has problems (a lesson's own, or a review's when its unit has no games). */ problems: boolean }
/** What a learner has done in a step: null for a part not finished yet, otherwise the best share of right answers (0–1). */
export interface StepWork { userId: number, stepId: number, games: number | null, problems: number | null, test: number | null, /** Went through the lecture to its end. */ read: boolean, at: number }
export interface ReportCell { done: boolean, percent: number | null }

/** A step counts as finished when every part in it is; a lesson that is only a lecture when it was read. */
export function stepCell(step: ReportStep, w: Omit<StepWork, 'userId' | 'stepId' | 'at'>): ReportCell {
  const parts = step.kind === 'test' ? [w.test] : [...(step.games ? [w.games] : []), ...(step.problems ? [w.problems] : [])]
  const got = parts.filter((p): p is number => p !== null)
  return { done: parts.length ? got.length === parts.length : w.read, percent: got.length ? Math.round(got.reduce((a, b) => a + b, 0) / got.length * 100) : null }
}

const mean = (list: number[]) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null)

export interface ReportRow { userId: number, cells: Record<number, ReportCell>, done: number, percent: number | null, last: number }
export interface CourseReport { rows: ReportRow[], steps: Record<number, { started: number, done: number, percent: number | null }>, completion: number, percent: number | null }

/** Every learner's row, each step's column, and the course as a whole. Latest learners first. */
export function courseReport(steps: ReportStep[], work: StepWork[]): CourseReport {
  const at = new Map(steps.map(s => [s.id, s]))
  const rows = new Map<number, ReportRow>()
  for (const w of work) {
    const step = at.get(w.stepId)
    if (!step) continue
    const row = rows.get(w.userId) ?? { userId: w.userId, cells: {}, done: 0, percent: null, last: 0 }
    row.cells[w.stepId] = stepCell(step, w)
    row.last = Math.max(row.last, w.at)
    rows.set(w.userId, row)
  }
  const list = [...rows.values()].sort((a, b) => b.last - a.last)
  for (const r of list) {
    const cells = Object.values(r.cells)
    r.done = cells.filter(c => c.done).length
    r.percent = mean(cells.flatMap(c => c.percent ?? []))
  }
  return {
    rows: list,
    steps: Object.fromEntries(steps.map((s) => {
      const cells = list.flatMap(r => r.cells[s.id] ?? [])
      return [s.id, { started: cells.length, done: cells.filter(c => c.done).length, percent: mean(cells.flatMap(c => c.percent ?? [])) }]
    })),
    completion: list.length && steps.length ? Math.round(list.reduce((n, r) => n + r.done, 0) / (list.length * steps.length) * 100) : 0,
    percent: mean(list.flatMap(r => r.percent ?? []))
  }
}
