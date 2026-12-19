/**
 * The AI tutor ("Mathmee ustoz"), the parts both sides share: where a chat happens, the limits on
 * what a student sends, and how video moments in a reply such as [3:15] are found.
 */

/** Where a tutor chat happens: in a lesson, on one question of a paper, or on its own page. */
export type TutorPlace
  = | { ctx: 'lesson', lessonId: number }
    | { ctx: 'question', attemptId: number, questionId: number }
    | { ctx: 'general' }

export interface TutorMessage { id: number, role: 'user' | 'assistant', content: string, image: boolean, at: string }
/** Whether the tutor is on for students, and how many messages are left today. */
export interface TutorStatus { enabled: boolean, left: number, limit: number }

export const TUTOR_TEXT_MAX = 2000
/** A photo arrives as a data: URL; the app shrinks it to at most 1280 px before sending. */
export const TUTOR_IMAGE_MAX = 3_000_000
/** Messages the model sees from earlier in the chat. */
export const TUTOR_HISTORY = 12
/** Messages a chat shows when it is opened. */
export const TUTOR_SHOWN = 50

/** The key a chat is stored under, one per place and student. */
export function tutorThread(p: TutorPlace): string {
  if (p.ctx === 'lesson') return `lesson:${p.lessonId}`
  if (p.ctx === 'question') return `q:${p.attemptId}:${p.questionId}`
  return 'general'
}

/** The place as query parameters, for the thread and chat requests. */
export function tutorQuery(p: TutorPlace): Record<string, string> {
  if (p.ctx === 'lesson') return { ctx: 'lesson', lessonId: String(p.lessonId) }
  if (p.ctx === 'question') return { ctx: 'question', attemptId: String(p.attemptId), questionId: String(p.questionId) }
  return { ctx: 'general' }
}

/** Whether a string is a photo the tutor accepts: a base64 JPEG, PNG or WebP data: URL, not too big. */
export function isTutorImage(s: unknown): s is string {
  return typeof s === 'string' && s.length <= TUTOR_IMAGE_MAX && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(s)
}

export type TutorPiece = { text: string } | { at: number, label: string }

/**
 * A reply cut into text and video moments: [3:15], [1:02:03] and [3:15–3:40] (the start counts)
 * become moments the app turns into buttons that play the lesson video from there.
 */
export function tutorPieces(s: string): TutorPiece[] {
  const out: TutorPiece[] = []
  const re = /\[(\d{1,2}(?::\d{2}){1,2})(?:\s*[-–]\s*\d{1,2}(?::\d{2}){1,2})?\]/g
  let last = 0
  for (const m of s.matchAll(re)) {
    const at = m[1]!.split(':').reduce((n, x) => n * 60 + Number(x), 0)
    if (m.index > last) out.push({ text: s.slice(last, m.index) })
    out.push({ at, label: m[1]! })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ text: s.slice(last) })
  return out
}
