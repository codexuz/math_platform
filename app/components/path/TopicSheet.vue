<script setup lang="ts">
/** A teacher's topic: its exercises, video lessons and timed test, each opened on its own. */
const level = defineModel<PathLevel | null>('level', { required: true })
const { t } = useI18n()
const { start, busy } = useStart()
// The name stays while the sheet slides away.
const shown = ref<PathLevel | null>(null)
watch(level, (l) => { if (l) shown.value = l })
const open = computed({ get: () => !!level.value, set: (v) => { if (!v) level.value = null } })
const rows = computed(() => {
  const x = shown.value?.topic
  if (!x) return []
  return [
    ...(x.problems ? [{ key: 'ex' as const, icon: 'i-lucide-pencil-line', label: t('g.map.exercises'), sub: t('g.map.nEx', { n: x.problems }) }] : []),
    ...(x.videos ? [{ key: 'vid' as const, icon: 'i-lucide-circle-play', label: t('g.map.videos'), sub: t('g.map.nVid', { n: x.videos }) }] : []),
    ...(x.testQuestions ? [{ key: 'test' as const, icon: 'i-lucide-timer', label: t('g.map.test'), sub: t('g.map.nTest', { n: x.testQuestions, m: x.testMinutes }) }] : [])
  ]
})
async function go(part: 'ex' | 'vid' | 'test') {
  const l = shown.value
  if (!l) return
  if (part === 'vid') return navigateTo(`/app/lesson/${l.id}`)
  if (part === 'test') return start({ mode: 'quiz', lessonId: l.id })
  return start({ mode: 'lesson', lessonId: l.id, ...(l.state === 'done' && !l.topic?.openTry ? { again: true } : {}) })
}
</script>

<template>
  <BottomSheet
    v-model:open="open"
    :title="shown?.title ?? ''"
  >
    <button
      v-for="r in rows"
      :key="r.key"
      type="button"
      class="tile flex min-h-16 items-center gap-4 px-4 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-primary"
      :disabled="!!busy"
      :data-testid="`topic-${r.key}`"
      @click="go(r.key)"
    >
      <UIcon
        :name="r.icon"
        class="size-6.5 text-primary"
      />
      <span class="flex-1">
        <span class="block font-bold text-highlighted">{{ r.label }}</span>
        <span class="block text-sm text-muted">{{ r.sub }}</span>
      </span>
      <UIcon
        :name="busy === (r.key === 'test' ? 'quiz' : 'lesson') ? 'i-lucide-loader-circle' : 'i-lucide-chevron-right'"
        class="size-5 text-muted"
        :class="busy === (r.key === 'test' ? 'quiz' : 'lesson') ? 'animate-spin' : ''"
      />
    </button>
    <p
      v-if="shown && !rows.length"
      class="text-muted"
    >
      {{ t('g.map.emptyTopic') }}
    </p>
  </BottomSheet>
</template>
