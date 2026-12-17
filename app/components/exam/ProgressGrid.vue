<script setup lang="ts">
/**
 * "Test progress": a numbered circle for every question (answered, blank, the current one) with
 * a legend. On phones it folds into one line that opens the grid.
 */
const props = defineProps<{ total: number, answered: Set<number>, current: number, foldable?: boolean, flagged?: Set<number> }>()
const emit = defineEmits<{ go: [i: number] }>()
const { t } = useI18n()
const open = ref(!props.foldable)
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
  <div class="rounded-2xl border border-default bg-default p-5">
    <button
      type="button"
      class="flex w-full items-center justify-between gap-2 text-start"
      :class="foldable ? 'cursor-pointer' : 'cursor-default'"
      :aria-expanded="open"
      @click="foldable && (open = !open)"
    >
      <span class="font-semibold text-highlighted">{{ t('ex.progress') }}<template v-if="foldable">: <b>{{ answered.size }}</b><span class="text-muted">/{{ total }}</span></template></span>
      <span
        v-if="!foldable"
        class="tabular"
      ><b class="text-highlighted">{{ answered.size }}</b><span class="text-muted">/{{ total }}</span></span>
      <UIcon
        v-else
        name="i-lucide-chevron-down"
        class="size-5 text-muted transition-transform"
        :class="open ? 'rotate-180' : ''"
      />
    </button>
    <div
      v-show="open"
      class="mt-4"
    >
      <div
        ref="grid"
        class="relative -m-1 grid grid-cols-6 gap-x-2 gap-y-2 p-1 sm:gap-x-3"
        :class="foldable ? '' : 'max-h-[max(12rem,calc(100dvh-30rem))] overflow-y-auto'"
        data-testid="navigator"
      >
        <button
          v-for="i in total"
          :key="i"
          type="button"
          class="relative mx-auto flex size-9 items-center justify-center rounded-full text-sm font-semibold tabular transition"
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
  </div>
</template>
