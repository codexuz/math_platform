/** How learners do in a course, for the builder's Results: worked out from what each finished. Covered by tests/report.test.ts. */

/** What a learner has done in a step: whether it is finished, and their mean best result in it, in percent. */
export interface StepWork { userId: number, stepId: number, done: boolean, percent: number | null, at: number }
export interface ReportCell { done: boolean, percent: number | null }

export const mean = (list: number[]) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null)

export interface ReportRow { userId: number, cells: Record<number, ReportCell>, done: number, percent: number | null, last: number }
export interface CourseReport { rows: ReportRow[], steps: Record<number, { started: number, done: number, percent: number | null }>, completion: number, percent: number | null }

/** Every learner's row, each step's column, and the course as a whole. Latest learners first. */
export function courseReport(steps: number[], work: StepWork[]): CourseReport {
  const rows = new Map<number, ReportRow>()
  for (const w of work) {
    if (!steps.includes(w.stepId)) continue
    const row = rows.get(w.userId) ?? { userId: w.userId, cells: {}, done: 0, percent: null, last: 0 }
    row.cells[w.stepId] = { done: w.done, percent: w.percent }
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
    steps: Object.fromEntries(steps.map((id) => {
      const cells = list.flatMap(r => r.cells[id] ?? [])
      return [id, { started: cells.length, done: cells.filter(c => c.done).length, percent: mean(cells.flatMap(c => c.percent ?? [])) }]
    })),
    completion: list.length && steps.length ? Math.round(list.reduce((n, r) => n + r.done, 0) / (list.length * steps.length) * 100) : 0,
    percent: mean(list.flatMap(r => r.percent ?? []))
  }
}
