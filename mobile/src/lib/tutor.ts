/** The AI tutor's side of the app: whether it is on, sending a message, and video moments in its replies. */
import { fetch } from 'expo/fetch'
import type { TutorPlace, TutorStatus } from '@site/shared/utils/tutor'
import { api, API_URL, ApiError, authHeaders } from './api'
import { useApi } from './use-api'

/** Whether to show the tutor's button. */
export const useTutorOn = () => !!useApi<TutorStatus>('/api/tutor/status').data?.enabled

export interface Piece { t?: string, done?: boolean, id?: number, left?: number, error?: string }
/** Sends a message; the reply comes back piece by piece while it is being written. */
export async function ask(body: { place: TutorPlace, text: string, image: string | null, lang: string }, onPiece: (p: Piece) => void, signal: AbortSignal) {
  const url = `${API_URL}/api/tutor/chat`
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders(url) }, body: JSON.stringify(body), signal })
  if (!res.ok || !res.body) {
    const j = await res.json().catch(() => null) as { statusMessage?: string } | null
    throw new ApiError(res.status, j?.statusMessage ?? 'other')
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  for (;;) {
    const { done, value } = await reader.read()
    buf += done ? '\n' : decoder.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() ?? ''
    for (const line of lines) if (line.trim()) onPiece(JSON.parse(line) as Piece)
    if (done) return
  }
}
export const clearThread = (query: Record<string, string>) => api('/api/tutor/thread', { method: 'DELETE', query })

/** A moment pressed in the chat ("3:15") plays the lecture's video, which is on the screen below. */
const listeners = new Set<(at: number) => void>()
export const playMoment = (at: number) => listeners.forEach(f => f(at))
export function onMoment(f: (at: number) => void) {
  listeners.add(f)
  return () => { listeners.delete(f) }
}
