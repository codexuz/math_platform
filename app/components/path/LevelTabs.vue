<script setup lang="ts">
/** The levels of a course (A1, A2 … or school grades), one of them shown. Only for courses with several. */
const props = defineProps<{ levels: PathLevel[], current: number }>()
defineEmits<{ pick: [PathLevel] }>()
const { t } = useI18n()
const root = ref<HTMLElement | null>(null)
/** Keeps the level shown in sight when the row is wider than the screen. */
const reveal = () => nextTick(() => root.value?.querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }))
onMounted(reveal)
watch(() => props.current, reveal)
</script>

<template>
  <div
    ref="root"
    class="scrollbar-none flex gap-2 overflow-x-auto px-4 py-2.5"
    role="radiogroup"
    :aria-label="t('g.map.level')"
    data-testid="levels"
  >
    <button
      v-for="l in levels"
      :key="l.id"
      type="button"
      role="radio"
      :aria-checked="l.id === current"
      class="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-primary"
      :class="l.id === current ? 'border-primary bg-primary/10 text-primary' : 'border-accented bg-default text-toned hover:bg-elevated/60'"
      :data-testid="`level-${l.id}`"
      @click="$emit('pick', l)"
    >
      <UIcon
        v-if="l.done === l.lessons"
        name="i-lucide-circle-check"
        class="size-4.5 text-correct"
      />
      {{ l.title }}
    </button>
  </div>
</template>
