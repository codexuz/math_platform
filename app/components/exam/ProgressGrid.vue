<script setup lang="ts">
/**
 * "Test progress": a numbered circle for every question (answered, blank, the current one) with
 * a legend. `bare`: in a panel that has its own title and frame.
 */
const props = defineProps<{ total: number, answered: Set<number>, current: number, bare?: boolean, flagged?: Set<number> }>()
const emit = defineEmits<{ go: [i: number] }>()
const { t } = useI18n()
const grid = ref<HTMLElement | null>(null)
// Keep the current question's circle in view when the grid scrolls (long papers).
watch(() => props.current, (i) => {
  const cell = grid.value?.children[i] as HTMLElement | undefined
  if (!cell || !grid.value) return
  const g = grid.value
  if (cell.offsetTop < g.scrollTop || cell.offsetTop + cell.offsetHeight > g.scrollTop + g.clientHeight) g.scrollTo({ top: cell.offsetTop - g.clientHeight / 2, behavior: 'smooth' })
})
function cell(i: number) {
  if (i === props.current) return 'ring-2 ring-primary text-primary bg-default'
  if (props.answered.has(i)) return 'ring-2 ring-success text-success bg-success/5'
  return 'bg-elevated text-muted hover:bg-accented/60'
}
</script>

<template>
  <div :class="bare ? '' : 'rounded-2xl border border-default bg-default p-5'">
    <div class="mb-4 flex items-center justify-between gap-2">
      <span :class="bare ? 'text-muted' : 'font-semibold text-highlighted'">{{ bare ? t('ex.answeredOf', { n: answered.size, total }) : t('ex.progress') }}</span>
      <span
        v-if="!bare"
        class="tabular"
      ><b class="text-highlighted">{{ answered.size }}</b><span class="text-muted">/{{ total }}</span></span>
    </div>
    <div
      ref="grid"
      class="relative -m-1 grid grid-cols-6 gap-x-2 gap-y-2 p-1 sm:gap-x-3"
      :class="bare ? '' : 'max-h-[max(12rem,calc(100dvh-30rem))] overflow-y-auto'"
      data-testid="navigator"
    >
      <button
        v-for="i in total"
        :key="i"
        type="button"
        class="relative mx-auto flex size-10 items-center justify-center rounded-full text-sm font-semibold tabular transition"
        :class="cell(i - 1)"
        :aria-label="t('ex.goTo', { n: i })"
        :aria-current="i - 1 === current ? 'step' : undefined"
        @click="emit('go', i - 1)"
      >
        {{ i }}
        <span
          v-if="flagged?.has(i - 1)"
          class="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-warning ring-2 ring-default"
        />
      </button>
    </div>
    <div class="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      <span class="flex items-center gap-1.5"><span class="size-3 rounded-full ring-2 ring-success" />{{ t('ex.answered') }}</span>
      <span class="flex items-center gap-1.5"><span class="size-3 rounded-full bg-accented" />{{ t('ex.blank') }}</span>
      <span class="flex items-center gap-1.5"><span class="size-3 rounded-full ring-2 ring-primary" />{{ t('ex.current') }}</span>
    </div>
  </div>
</template>
