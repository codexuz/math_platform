/** Starts a session (practice or a test) and opens it; errors show as a toast. */
export function useStart() {
  const showError = useApiError()
  const busy = ref<string | null>(null)
  async function start(body: { mode: 'daily' | 'mistakes' } | { mode: 'topic', topicId: number } | { mode: 'lesson', lessonId: number, again?: boolean } | { mode: 'test', lessonId: number } | { mode: 'exercise', exerciseId: number }, tag: string = body.mode) {
    if (busy.value) return
    busy.value = tag
    try {
      const { id, player } = await $fetch<{ id: number, player: 'test' | 'practice' }>('/api/attempts', { method: 'POST', body })
      // Tests and exercises that keep their answers for the end run in the test runner; the rest in the practice player.
      await navigateTo(`/app/${player}/${id}`)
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
