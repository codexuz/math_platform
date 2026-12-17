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
  key?: string | Record<string, string> | null
}
export interface AttemptView {
  id: number
  mode: 'mock' | 'topic' | 'daily' | 'mistakes'
  title: string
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
  key: string | Record<string, string> | null
}
