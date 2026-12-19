/** Starts a session (practice or mock) and opens it; errors show as a toast. */
export function useStart() {
  const showError = useApiError()
  const busy = ref<string | null>(null)
  async function start(body: { mode: 'daily' | 'mistakes' } | { mode: 'topic', topicId: number } | { mode: 'mock', testId: number } | { mode: 'lesson', lessonId: number, again?: boolean }, tag: string = body.mode) {
    if (busy.value) return
    busy.value = tag
    try {
      const { id } = await $fetch<{ id: number }>('/api/attempts', { method: 'POST', body })
      await navigateTo(body.mode === 'mock' ? `/app/mocks/${id}` : `/app/practice/${id}`)
    } catch (e) {
      showError(e)
    } finally {
      busy.value = null
    }
  }
  return { start, busy }
}

/** Whole days from today (Tashkent) to an ISO date, or null. */
export function daysUntil(date: string | null | undefined) {
  if (!date) return null
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${tashkentDay()}T00:00:00Z`)) / 86_400_000)
}
