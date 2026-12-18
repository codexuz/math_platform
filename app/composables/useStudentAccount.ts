/**
 * The signed-in student's exam and account actions, shared by the sidebar (large screens) and the
 * tab bar's More sheet (phones): switching exam, the settings and admin links, and logging out.
 */
export async function useStudentAccount() {
  // Every composable before the first await, while the Nuxt instance is still in reach.
  const { t } = useI18n()
  const { clear } = useUserSession()
  const showError = useApiError()
  const { data: me } = await useMe()

  // The school the student prepares for: switching it changes topics, tests and the home plan.
  const exam = computed(() => examByKey(prepExam(me.value?.exam)) ?? EXAMS[0]!)
  async function setExam(key: PrepExam) {
    if (key === exam.value.key) return
    try {
      await $fetch('/api/me', { method: 'PATCH', body: { exam: key } })
      await refreshNuxtData()
    } catch (e) {
      showError(e)
    }
  }
  const shortExams = computed(() => EXAMS.map(e => ({ key: e.key as PrepExam, short: e.short, name: t(`exams.${e.key}.name`), image: e.image })))

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clear()
    await navigateTo('/')
  }
  const links = computed(() => [
    { label: t('app.settings'), icon: 'i-lucide-settings', to: '/app/settings' },
    ...(me.value?.role === 'admin' ? [{ label: 'Admin', icon: 'i-lucide-shield', to: '/admin' }] : [])
  ])
  return { me, exam, setExam, shortExams, logout, links }
}
