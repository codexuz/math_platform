/** The shapes the session API sends (see server/api/attempts). */
export interface AttemptAnswer {
  questionId: number
  given: Given | null
  flagged: boolean
  correct?: boolean
  share?: number
  parts?: Record<string, boolean>
  answer?: string
  solution?: string
  key?: string | string[] | Record<string, string> | null
}
export interface AttemptView {
  id: number
  mode: 'test' | 'topic' | 'daily' | 'mistakes' | 'lesson'
  /** The step of the course this belongs to (modes lesson and test). */
  lessonId?: number | null
  /** A topic's exercises or test: its course (to go back to) and the topic's title. */
  lesson?: { course: { slug: string, title: string }, title: string } | null
  title: string
  /** Topic names by id, for the question's info popover. */
  topics: Record<number, string>
  finished: boolean
  deadline: string | null
  now: string
  questions: PublicQuestion[]
  answers: AttemptAnswer[]
}
export interface Marked {
  correct: boolean
  share: number
  parts?: Record<string, boolean>
  xp: number
  answer: string
  solution: string
  key: string | string[] | Record<string, string> | null
}
