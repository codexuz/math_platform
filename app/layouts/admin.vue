<script setup lang="ts">
/** The admin area (English only): statistics, content bank, tests, exam formats, uploads, stories, ads, AI, background jobs and users. */
import type { NavigationMenuItem } from '@nuxt/ui'

const open = ref(false)
const items: NavigationMenuItem[] = [
  { label: 'Overview', icon: 'i-lucide-layout-dashboard', to: '/admin', exact: true },
  { label: 'Statistics', icon: 'i-lucide-chart-line', to: '/admin/stats' },
  { label: 'Questions', icon: 'i-lucide-list-checks', to: '/admin/questions' },
  { label: 'Topics', icon: 'i-lucide-folder-tree', to: '/admin/topics' },
  { label: 'Tests', icon: 'i-lucide-clipboard-list', to: '/admin/tests' },
  { label: 'Exam formats', icon: 'i-lucide-ruler', to: '/admin/templates' },
  { label: 'Media', icon: 'i-lucide-images', to: '/admin/media' },
  { label: 'Stories', icon: 'i-lucide-circle-play', to: '/admin/stories' },
  { label: 'Ads', icon: 'i-lucide-megaphone', to: '/admin/ads' },
  { label: 'AI', icon: 'i-lucide-sparkles', to: '/admin/ai' },
  { label: 'Sign-in', icon: 'i-lucide-key-round', to: '/admin/sign-in' },
  { label: 'Jobs', icon: 'i-lucide-loader', to: '/admin/jobs' },
  { label: 'Users', icon: 'i-lucide-users', to: '/admin/users' }
]
const back: NavigationMenuItem[] = [{ label: 'Student app', icon: 'i-lucide-arrow-left', to: '/app' }]
const navUi = {
  link: 'py-2 px-3 font-semibold data-active:before:ring-[1.5px] data-active:before:ring-primary/25 hover:not-data-active:before:bg-elevated/70',
  linkLeadingIcon: 'size-5'
}
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      v-model:open="open"
      collapsible
      :default-size="15"
      :ui="{ header: 'h-16', footer: 'border-t border-default' }"
    >
      <template #header="{ collapsed }">
        <AppLogo
          :compact="collapsed"
          to="/admin"
        />
        <UBadge
          v-if="!collapsed"
          label="Admin"
          color="neutral"
          variant="subtle"
          class="ms-auto"
        />
      </template>
      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="items"
          orientation="vertical"
          tooltip
          :ui="navUi"
        />
      </template>
      <template #footer="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="back"
          orientation="vertical"
          tooltip
          :ui="navUi"
          class="w-full"
        />
      </template>
    </UDashboardSidebar>
    <slot />
  </UDashboardGroup>
</template>
