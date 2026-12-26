/** Mock tests: timed tests of a whole level of a course, apart from the lessons on its path. */
export const MOCK_QUESTIONS_MAX = 100
export const MOCK_MINUTES_MAX = 240

export type MockState = 'new' | 'going' | 'done'
/** A mock test in the learner's list. */
export interface MockCard {
  id: number
  title: string
  state: MockState
  questions: number
  /** The first and last unit of the path it covers. */
  units: [number, number] | null
  minutes: number
  /** The best percent so far, or null. */
  best: number | null
  /** Premium, and this learner has no access. */
  locked: boolean
}
/** The mock tests of the learner's course, in the order of its path. */
export interface MocksView {
  course: { id: number, title: string }
  tests: MockCard[]
}
/** A mock test before it starts. */
export interface MockView extends MockCard {
  course: string
  summary: string | null
  /** The try to go on with. */
  openTry: number | null
  history: { id: number, at: string, percent: number }[]
}

export const mockState = (open: boolean, best: number | null): MockState => (open ? 'going' : best === null ? 'new' : 'done')
/** What a mock test needs before learners can have it, or null. */
export const mockGap = (questions: number) => (questions ? null : 'Add at least one question.')
/** Why a question cannot be asked in a mock test, or null: the score shows at once, so nobody marks written work. */
export const mockQuestionProblem = (type: string) => (type === 'essay' ? 'A mock test is scored at once, so it cannot have written work.' : null)

/** The text for the units a test covers: its key and values. */
export const unitsText = ([a, b]: [number, number]): [string, Record<string, number>] => (a === b ? ['mock.unit', { a }] : ['mock.units', { a, b }])
