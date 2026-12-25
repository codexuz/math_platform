import type { NavigationMenuItem } from '@nuxt/ui'

/** The student site's sections. The five tabs are the app's: the path, practice, the ranking, missions and the profile. */
export function useStudentNav() {
  const { t } = useI18n()
  const { data: game } = useGame()
  /** Missions done whose coins wait to be taken. */
  const ready = computed(() => game.value?.quests.filter(q => q.done && !q.claimed).length ?? 0)
  const tabs = computed(() => [
    { label: t('g.tabs.map'), icon: 'i-lucide-route', to: '/app', exact: true },
    { label: t('g.tabs.practice'), icon: 'i-lucide-dumbbell', to: '/app/practice', exact: true },
    { label: t('g.tabs.ranking'), icon: 'i-lucide-trophy', to: '/app/ranking' },
    { label: t('g.tabs.missions'), icon: 'i-lucide-target', to: '/app/quests', badge: ready.value || undefined },
    { label: t('g.tabs.profile'), icon: 'i-lucide-user-round', to: '/app/profile' }
  ])
  const rewards = computed(() => [
    { label: t('nav2.shop'), icon: 'i-lucide-store', to: '/app/shop' }
  ])
  const groups = computed<NavigationMenuItem[][]>(() => [
    [
      ...tabs.value,
      { label: t('nav2.rewards'), type: 'label' as const },
      ...rewards.value
    ]
  ])
  return { tabs, rewards, groups }
}
