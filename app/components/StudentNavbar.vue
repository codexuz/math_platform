<script setup lang="ts">
/**
 * The top bar of every student page. Large screens: the sidebar collapse button, the title and the
 * game stats. Phones: the logo and the game stats; the title stays for screen readers only, since
 * the tab bar already shows where you are and phones have no sidebar to open.
 */
defineProps<{ title: string }>()
</script>

<template>
  <UDashboardNavbar
    :title="title"
    :toggle="false"
    :ui="{ right: 'gap-1 sm:gap-2', title: 'font-extrabold max-lg:sr-only' }"
  >
    <template #leading>
      <UDashboardSidebarCollapse class="max-lg:hidden" />
      <AppLogo
        compact
        to="/app"
        class="lg:hidden"
      />
    </template>
    <template #right>
      <slot name="right" />
      <GameStats />
      <LangSwitch class="max-lg:hidden" />
    </template>
  </UDashboardNavbar>
</template>
