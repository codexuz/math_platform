<script setup lang="ts">
/** "Time left" with the clock in a white pill; it turns red near the end: the last ten minutes of a test, less in something short. */
const props = defineProps<{ ms: number, /** How long it was given, in ms. */ of?: number }>()
const { t } = useI18n()
const parts = computed(() => {
  const s = Math.max(0, Math.floor(props.ms / 1000))
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(n => String(n).padStart(2, '0'))
})
const low = computed(() => props.ms < Math.min(10 * 60_000, (props.of ?? Infinity) / 5))
</script>

<template>
  <div
    class="flex items-center justify-between gap-3 rounded-2xl px-5 py-4 transition-colors"
    :class="low ? 'bg-error/10' : 'bg-primary/10'"
  >
    <span class="font-semibold text-highlighted">{{ t('ex.timeLeft') }}</span>
    <span
      class="flex shrink-0 items-center gap-2 rounded-xl bg-default px-4 py-2 text-lg whitespace-nowrap max-sm:px-3 font-bold tabular shadow-xs"
      :class="low ? 'text-error' : 'text-primary'"
      role="timer"
      data-testid="timer"
    >
      <UIcon
        name="i-lucide-clock-3"
        class="size-5"
      />
      {{ parts.join(' : ') }}
    </span>
  </div>
</template>
