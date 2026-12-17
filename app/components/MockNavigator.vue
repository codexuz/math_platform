<script setup lang="ts">
/** The numbered grid of a mock: answered, flagged and current questions at a glance. */
defineProps<{
  questions: PublicQuestion[]
  cell: (q: PublicQuestion, i: number) => { color: 'primary' | 'warning' | 'success' | 'neutral', variant: 'solid' | 'soft' | 'outline' }
  answered: number
  flagged: number
}>()
defineEmits<{ go: [i: number] }>()
const { t } = useI18n()
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <span class="font-semibold text-highlighted">{{ t('run.progress') }}</span>
      <span class="text-sm text-muted tabular">{{ answered }} / {{ questions.length }}</span>
    </div>
    <UProgress
      :model-value="answered"
      :max="questions.length || 1"
      size="sm"
      color="success"
    />
    <div
      class="grid grid-cols-6 gap-1.5"
      data-testid="navigator"
    >
      <UButton
        v-for="(q, i) in questions"
        :key="q.id"
        :label="String(i + 1)"
        size="sm"
        :color="cell(q, i).color"
        :variant="cell(q, i).variant"
        class="justify-center tabular"
        @click="$emit('go', i)"
      />
    </div>
    <div class="flex flex-wrap gap-2">
      <UBadge
        :label="t('run.answeredN', { n: answered })"
        color="success"
        variant="soft"
      />
      <UBadge
        :label="t('run.leftN', { n: questions.length - answered })"
        color="neutral"
        variant="outline"
      />
      <UBadge
        v-if="flagged"
        :label="t('run.flaggedN', { n: flagged })"
        color="warning"
        variant="soft"
        icon="i-lucide-flag"
      />
    </div>
  </div>
</template>
