<script setup lang="ts">
/** The top bar of every student page: the sidebar toggle, the title and the game stats. */
defineProps<{ title: string }>()
</script>

<template>
  <UDashboardNavbar
    :title="title"
    :ui="{ right: 'gap-1 sm:gap-2', title: 'font-extrabold' }"
  >
    <template #leading>
      <UDashboardSidebarCollapse />
    </template>
    <template #right>
      <slot name="right" />
      <GameStats />
      <LangSwitch class="max-sm:hidden" />
    </template>
  </UDashboardNavbar>
</template>
