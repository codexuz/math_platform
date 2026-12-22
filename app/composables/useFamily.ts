/** The account and its children, and playing as one of them. */
export interface Family { account: { phone: string | null, telegram: string | null }, profiles: Profile[] }

export function useFamily() {
  return useFetch<Family>('/api/family', { key: 'family' })
}

/** Plays as someone else from here on. The page is loaded anew, so nothing of the one before stays on it. */
export function useSwitchPlayer() {
  const showError = useApiError()
  const switching = ref<number | null>(null)
  async function switchTo(id: number, to = '/app') {
    switching.value = id
    try {
      await $fetch('/api/family/play', { method: 'POST', body: { id } })
      await navigateTo(to, { external: true })
    } catch (e) {
      showError(e)
      switching.value = null
    }
  }
  return { switchTo, switching }
}

/** Signs out and leaves for the home page. */
export function useLogout() {
  const { clear } = useUserSession()
  return async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clear()
    clearNuxtData()
    await navigateTo('/')
  }
}
