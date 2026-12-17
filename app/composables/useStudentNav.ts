import type { NavigationMenuItem } from '@nuxt/ui'

/** The student app's sections: sidebar groups and the phone tab bar. Each has a tone (main.css). */
export function useStudentNav() {
  const { t } = useI18n()
  const groups = computed<NavigationMenuItem[][]>(() => [
    [
      { label: t('nav2.home'), icon: 'i-lucide-house', to: '/app', exact: true, class: 'tone-blue' },
      { label: t('nav2.topics'), icon: 'i-lucide-book-open', to: '/app/topics', class: 'tone-grass' },
      { label: t('nav2.tests'), icon: 'i-lucide-clipboard-check', to: '/app/mocks', class: 'tone-red' },
      { label: t('nav2.contests'), icon: 'i-lucide-swords', to: '/app/contests', class: 'tone-grape' },
      { label: t('nav2.ranking'), icon: 'i-lucide-trophy', to: '/app/ranking', class: 'tone-sun' }
    ],
    [
      { label: t('nav2.quests'), icon: 'i-lucide-list-checks', to: '/app/quests', class: 'tone-sky' },
      { label: t('nav2.shop'), icon: 'i-lucide-store', to: '/app/shop', class: 'tone-orange' },
      { label: t('app.mistakes'), icon: 'i-lucide-rotate-ccw', to: '/app/mistakes', class: 'tone-rose' },
      { label: t('app.analytics'), icon: 'i-lucide-chart-column', to: '/app/analytics', class: 'tone-teal' },
      { label: t('nav2.profile'), icon: 'i-lucide-circle-user-round', to: '/app/profile', class: 'tone-pink' }
    ],
    [
      { label: t('app.lessons'), icon: 'i-lucide-play-circle', badge: t('app.soon'), disabled: true },
      { label: t('app.tutor'), icon: 'i-lucide-sparkles', badge: t('app.soon'), disabled: true }
    ]
  ])
  const tabs = computed<NavigationMenuItem[]>(() => [
    { label: t('nav2.home'), icon: 'i-lucide-house', to: '/app', exact: true, class: 'tone-blue' },
    { label: t('nav2.topics'), icon: 'i-lucide-book-open', to: '/app/topics', class: 'tone-grass' },
    { label: t('nav2.tests'), icon: 'i-lucide-clipboard-check', to: '/app/mocks', class: 'tone-red' },
    { label: t('nav2.contests'), icon: 'i-lucide-swords', to: '/app/contests', class: 'tone-grape' },
    { label: t('nav2.ranking'), icon: 'i-lucide-trophy', to: '/app/ranking', class: 'tone-sun' }
  ])
  return { groups, tabs }
}
