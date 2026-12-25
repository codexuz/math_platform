/** Starting a try (a review's problems, a timed test, an exercise) and opening the screen that plays it. */
import { router } from 'expo-router'
import { api, ApiError } from './api'

type T = (key: string, vars?: Record<string, string | number>) => string
export type StartBody = { mode: 'exercise', exerciseId: number } | { mode: 'lesson', lessonId: number, again?: boolean } | { mode: 'test', lessonId: number }

/** `instead`: the screen it starts from is done with and does not come back. */
export async function startAttempt(body: StartBody, instead = false) {
  const { id, player } = await api<{ id: number, player: 'test' | 'practice' }>('/api/attempts', { method: 'POST', body })
  const to = { pathname: player === 'test' ? '/test/[id]' as const : '/questions/[id]' as const, params: { id: String(id) } }
  if (instead) router.replace(to)
  else router.push(to)
}

const KNOWN = ['no_tries', 'no_questions', 'locked', 'premium', 'time_up', 'finished', 'rate_limited']
/** What went wrong, in the learner's words. */
export function problem(e: unknown, t: T): string {
  const code = e instanceof ApiError ? e.code : ''
  return code === 'offline' ? t('common.offline') : KNOWN.includes(code) ? t(`err.${code}`) : t('err.generic')
}
