/** The account and its children, and playing as one of them. */
export interface Family { account: { phone: string | null, telegram: string | null, /** The parents' page has a PIN, and whether it is open right now. */ pin: boolean, open: boolean }, profiles: Profile[] }

export function useFamily(options: { immediate?: boolean } = {}) {
  return useFetch<Family>('/api/family', { key: 'family', ...options })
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

/** Until when the parents' page stays open in this tab after its sum was solved. */
export const GATE_KEY = 'parents-until'

/** Signs out and leaves for the home page. The next one in this tab solves the parents' sum again. */
export function useLogout() {
  const { clear } = useUserSession()
  return async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    try {
      sessionStorage.removeItem(GATE_KEY)
    } catch { /* storage blocked: nothing was kept */ }
    await clear()
    clearNuxtData()
    await navigateTo('/')
  }
}
