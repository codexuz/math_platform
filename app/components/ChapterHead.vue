<script setup lang="ts">
/** A chapter's heading on the course page: "N-BO'LIM", its name, and a short count on the right. */
defineProps<{ n: number, name: string, meta?: string }>()
const { t } = useI18n()
</script>

<template>
  <header class="flex items-end justify-between gap-3 px-1">
    <div class="min-w-0">
      <p class="text-xs font-bold tracking-wide text-primary uppercase">
        {{ t('course.chapterN', { n }) }}
      </p>
      <h2 class="text-lg font-bold text-balance text-highlighted">
        {{ name }}
      </h2>
    </div>
    <span
      v-if="meta"
      class="shrink-0 pb-0.5 text-sm font-semibold text-muted tabular"
    >{{ meta }}</span>
  </header>
</template>
