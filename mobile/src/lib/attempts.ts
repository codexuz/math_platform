/** Starting a try (a review's problems, a timed test, an exercise, a mock test) and opening the screen that plays it. */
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

/** Starts a try at a mock test, or goes on with the open one. */
export async function startMock(id: number, instead = false) {
  const made = await api<{ id: number }>(`/api/mocks/${id}/start`, { method: 'POST' })
  const to = { pathname: '/mocks/run/[id]' as const, params: { id: String(made.id) } }
  if (instead) router.replace(to)
  else router.push(to)
}

/** Opens the result of a finished try in place of the screen it was done on. */
export function showResult(mock: boolean, id: string, fresh = false) {
  const params = { id, ...(fresh ? { fresh: '1' } : {}) }
  router.replace(mock ? { pathname: '/mocks/result/[id]', params } : { pathname: '/results/[id]', params })
}

const KNOWN = ['no_tries', 'no_questions', 'locked', 'premium', 'time_up', 'finished', 'rate_limited']
/** What went wrong, in the learner's words. */
export function problem(e: unknown, t: T): string {
  const code = e instanceof ApiError ? e.code : ''
  return code === 'offline' ? t('common.offline') : KNOWN.includes(code) ? t(`err.${code}`) : t('err.generic')
}
