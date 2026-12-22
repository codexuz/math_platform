import { SKILLS, type Skill } from './exercises'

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

// ---------- By skill ----------

/** Marks a learner earned in a skill, from their best try at each exercise and test. A question left blank earned nothing. */
export interface SkillMarks { userId: number, skill: Skill, questions: number, earned: number, possible: number }
export interface SkillScore { percent: number, questions: number }
export type SkillScores = Partial<Record<Skill, SkillScore>>
export interface SkillsReport {
  /** The learners together, each counting once however many questions they did. */
  all: { skill: Skill, percent: number, learners: number, questions: number }[]
  by: Record<number, SkillScores>
}

export function skillsReport(marks: SkillMarks[]): SkillsReport {
  const sums = new Map<string, SkillMarks>()
  for (const m of marks) {
    const s = sums.get(`${m.userId}:${m.skill}`)
    if (s) Object.assign(s, { questions: s.questions + m.questions, earned: s.earned + m.earned, possible: s.possible + m.possible })
    else sums.set(`${m.userId}:${m.skill}`, { ...m })
  }
  const scores = [...sums.values()].filter(s => s.possible > 0).map(s => ({ ...s, percent: Math.round(s.earned / s.possible * 100) }))
  const by: SkillsReport['by'] = {}
  for (const { userId, skill, percent, questions } of scores) (by[userId] ??= {})[skill] = { percent, questions }
  return {
    all: SKILLS.flatMap((skill) => {
      const own = scores.filter(s => s.skill === skill)
      return own.length ? [{ skill, percent: mean(own.map(s => s.percent))!, learners: own.length, questions: own.reduce((n, s) => n + s.questions, 0) }] : []
    }),
    by
  }
}

/** The skill to work on first: the lowest of those met in at least three questions, when there are two to compare. */
export function weakestSkill(scores: SkillScores | undefined): { skill: Skill, percent: number } | null {
  const met = SKILLS.flatMap((skill) => {
    const s = scores?.[skill]
    return s && s.questions >= 3 ? [{ skill, percent: s.percent }] : []
  })
  return met.length < 2 ? null : met.reduce((low, s) => (s.percent < low.percent ? s : low))
}
