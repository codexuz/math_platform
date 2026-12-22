<script setup lang="ts">
/** What to expect of an exercise, before it starts. */
const props = defineProps<{ exercise: Pick<ExerciseCard, 'form' | 'questions' | 'minutes' | 'pass' | 'tries' | 'used'> }>()
const { t } = useI18n()
const facts = computed(() => {
  const x = props.exercise
  return [
    x.form === 'game' ? { icon: 'i-lucide-gamepad-2', label: t('task.game') } : { icon: FORM_ICONS[x.form], label: t('les.nQuestions', { n: x.questions }) },
    ...(x.form === 'game' ? [] : [{ icon: 'i-lucide-clock-3', label: x.minutes ? t('hub.minutes', { n: x.minutes }) : t('task.noTime') }]),
    { icon: 'i-lucide-flag', label: x.pass ? t('task.pass', { n: x.pass }) : t('task.passAny') },
    { icon: 'i-lucide-rotate-ccw', label: x.tries ? t('task.tries', { used: x.used, max: x.tries }) : t('task.triesAny') }
  ]
})
</script>

<template>
  <ul class="grid grid-cols-2 gap-3">
    <li
      v-for="f in facts"
      :key="f.icon"
      class="flex items-center gap-2.5 rounded-2xl border-2 border-accented bg-default px-3 py-3"
    >
      <UIcon
        :name="f.icon"
        class="size-6 shrink-0 text-primary"
      />
      <span class="min-w-0 text-[0.95rem] leading-tight font-bold text-highlighted">{{ f.label }}</span>
    </li>
  </ul>
</template>
