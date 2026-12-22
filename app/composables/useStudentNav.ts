import type { NavigationMenuItem } from '@nuxt/ui'

const EXAM_PAGE = /^\/app\/(exam|topics|mocks|lessons|contests|mistakes|analytics|tutor|results)\b/

/**
 * The student site's sections. The four tabs are the app's: the path, practice, missions and the
 * profile. Learners on an exam course also get the exam sections (the plan, topics, tests …), in
 * the sidebar on large screens and as tiles on the practice page.
 */
export function useStudentNav() {
  const { t } = useI18n()
  const { data: me } = useMe()
  const { data: game } = useGame()
  /** Missions done whose coins wait to be taken. */
  const ready = computed(() => game.value?.quests.filter(q => q.done && !q.claimed).length ?? 0)
  const route = useRoute()
  /** Also on the exam pages themselves, e.g. from a link while another course is open. */
  const isExam = computed(() => me.value?.subject === 'exam' || EXAM_PAGE.test(route.path))
  const tabs = computed(() => [
    { label: t('g.tabs.map'), icon: 'i-lucide-route', to: '/app', exact: true },
    { label: t('g.tabs.practice'), icon: 'i-lucide-dumbbell', to: '/app/practice', exact: true },
    { label: t('g.tabs.missions'), icon: 'i-lucide-target', to: '/app/quests', badge: ready.value || undefined },
    { label: t('g.tabs.profile'), icon: 'i-lucide-user-round', to: '/app/profile' }
  ])
  const exam = computed(() => isExam.value
    ? [
        { label: t('app.plan'), icon: 'i-lucide-calendar-check', to: '/app/exam' },
        { label: t('nav2.topics'), icon: 'i-lucide-book-open', to: '/app/topics' },
        { label: t('nav2.tests'), icon: 'i-lucide-clipboard-check', to: '/app/mocks' },
        { label: t('app.lessons'), icon: 'i-lucide-play-circle', to: '/app/lessons' },
        { label: t('nav2.contests'), icon: 'i-lucide-swords', to: '/app/contests' },
        { label: t('app.mistakes'), icon: 'i-lucide-bookmark', to: '/app/mistakes' },
        { label: t('app.analytics'), icon: 'i-lucide-chart-column', to: '/app/analytics' },
        ...(me.value?.child ? [] : [{ label: t('app.tutor'), icon: 'i-lucide-sparkles', to: '/app/tutor' }])
      ]
    : [])
  const rewards = computed(() => [
    { label: t('nav2.ranking'), icon: 'i-lucide-trophy', to: '/app/ranking' },
    { label: t('nav2.shop'), icon: 'i-lucide-store', to: '/app/shop' }
  ])
  const groups = computed<NavigationMenuItem[][]>(() => [
    [
      ...tabs.value,
      ...(exam.value.length ? [{ label: t('g.map.schools'), type: 'label' as const }, ...exam.value] : []),
      { label: t('nav2.rewards'), type: 'label' as const },
      ...rewards.value
    ]
  ])
  return { tabs, exam, rewards, groups }
}
