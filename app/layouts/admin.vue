<script setup lang="ts">
/**
 * The admin area (English only), in the student app's violet sidebar: overview and statistics, the
 * content (courses, media), growth (stories, ads, daily tasks and achievements) and settings
 * (AI, sign-in, background jobs, users).
 */
import type { NavigationMenuItem } from '@nuxt/ui'

const open = ref(false)
const { data: me } = await useMe()
const route = useRoute()
const items = computed((): NavigationMenuItem[][] => [[
  { label: 'Overview', icon: 'i-lucide-layout-dashboard', to: '/admin', exact: true },
  { label: 'Statistics', icon: 'i-lucide-chart-line', to: '/admin/stats' },
  { label: 'Content', type: 'label' },
  // Courses hold everything taught: levels, units, lessons, reviews, tests and chests, with their words.
  { label: 'Courses', icon: 'i-lucide-route', to: '/admin/courses', active: /^\/admin\/(courses|lessons)/.test(route.path) },
  { label: 'Question bank', icon: 'i-lucide-list-checks', to: '/admin/questions' },
  { label: 'Media', icon: 'i-lucide-images', to: '/admin/media' },
  { label: 'Growth', type: 'label' },
  { label: 'Stories', icon: 'i-lucide-circle-play', to: '/admin/stories' },
  { label: 'Ads', icon: 'i-lucide-megaphone', to: '/admin/ads' },
  { label: 'Rewards', icon: 'i-lucide-gift', to: '/admin/rewards' },
  { label: 'Settings', type: 'label' },
  { label: 'AI', icon: 'i-lucide-sparkles', to: '/admin/ai' },
  { label: 'Sign-in', icon: 'i-lucide-key-round', to: '/admin/sign-in' },
  { label: 'Jobs', icon: 'i-lucide-loader', to: '/admin/jobs' },
  { label: 'Users', icon: 'i-lucide-users', to: '/admin/users' }
]])
const logout = useLogout()
const back: NavigationMenuItem[] = [
  { label: 'Student app', icon: 'i-lucide-arrow-left', to: '/app' },
  { label: 'Sign out', icon: 'i-lucide-log-out', onSelect: () => { logout() } }
]
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      v-model:open="open"
      collapsible
      :default-size="15"
      :ui="BRAND_SIDEBAR_UI"
    >
      <template #header="{ collapsed }">
        <AppLogo
          :compact="collapsed"
          to="/admin"
          on-brand
        />
        <span
          v-if="!collapsed"
          class="ms-auto rounded-md bg-white/20 px-2 py-0.5 text-xs font-semibold text-white"
        >Admin</span>
      </template>
      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="items"
          orientation="vertical"
          tooltip
          :ui="brandNavUi(collapsed)"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="back"
          orientation="vertical"
          tooltip
          :ui="brandNavUi(collapsed)"
          class="mt-auto"
        />
      </template>
      <template #footer="{ collapsed }">
        <div
          class="flex w-full items-center gap-2 px-1 py-1"
          :class="collapsed ? 'justify-center' : ''"
        >
          <UAvatar
            :alt="me?.name"
            size="sm"
            :ui="{ root: 'bg-white/20', fallback: 'text-white' }"
          />
          <span
            v-if="!collapsed"
            class="truncate text-sm font-medium text-white"
          >{{ me?.name }}</span>
        </div>
      </template>
    </UDashboardSidebar>
    <slot />
  </UDashboardGroup>
</template>
