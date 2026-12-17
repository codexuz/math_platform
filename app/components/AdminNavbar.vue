<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <UDashboardNavbar :title="title">
    <template #leading>
      <UDashboardSidebarCollapse />
    </template>
    <template #right>
      <slot name="right" />
      <UColorModeButton />
    </template>
  </UDashboardNavbar>
</template>
