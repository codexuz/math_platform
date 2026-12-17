<script setup lang="ts">
/** Makon-style switcher between the exams a student chose, at the top of the sidebar. */
const { t } = useI18n()
const { goal, switchExam } = useGoal()
const items = computed(() => goal.value.exams.map(k => examByKey(k)!).filter(Boolean))
</script>

<template>
  <div
    v-if="items.length > 1"
    class="flex gap-1 rounded-xl bg-white/15 p-1"
    role="tablist"
    :aria-label="t('app.exam')"
  >
    <button
      v-for="e in items"
      :key="e.key"
      type="button"
      role="tab"
      :aria-selected="goal.exam === e.key"
      class="flex-1 rounded-lg px-2 py-1.5 text-xs font-extrabold transition"
      :class="goal.exam === e.key ? 'bg-white text-dodger-700 shadow-sm' : 'text-white/90 hover:bg-white/10'"
      :title="t(`exams.${e.key}.name`)"
      :data-testid="`switch-${e.key}`"
      @click="switchExam(e.key)"
    >
      {{ e.short }}
    </button>
  </div>
  <div
    v-else-if="items[0]"
    class="flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-extrabold text-white"
  >
    <UIcon
      :name="items[0].icon"
      class="size-4"
    />{{ t(`exams.${items[0].key}.name`) }}
  </div>
</template>
