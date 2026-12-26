/** Starts a session (practice or a test) and opens it; errors show as a toast. */
export function useStart() {
  const showError = useApiError()
  const busy = ref<string | null>(null)
  async function start(body: { mode: 'lesson', lessonId: number, again?: boolean } | { mode: 'test', lessonId: number } | { mode: 'exercise', exerciseId: number } | { mode: 'mock', mockId: number }, tag: string = body.mode) {
    if (busy.value) return
    busy.value = tag
    try {
      if (body.mode === 'mock') {
        const { id } = await $fetch<{ id: number }>(`/api/mocks/${body.mockId}/start`, { method: 'POST' })
        return await navigateTo(tryPlace(true).run(id))
      }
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
