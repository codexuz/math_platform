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
  mode: 'mock' | 'topic' | 'daily' | 'mistakes' | 'lesson'
  /** A topic's problems: the lesson (topic) they belong to. */
  lessonId?: number | null
  /** A topic's problems: its course (to go back to) and the topic's title. */
  lesson?: { course: { slug: string, title: string }, title: string } | null
  /** Practice: a video for each problem's type (the teacher's moment, else a lesson on its topic), by question id. */
  videos?: Record<number, QuestionVideo>
  title: string
  /** The exam template of a mock, and its sections (Critical thinking, Maths, English …). */
  template: string | null
  sections: { label: string, from: number, to: number, count: number }[]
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
  /** The teacher solving this question on video, when a lesson has it. */
  video?: QuestionVideo | null
}
