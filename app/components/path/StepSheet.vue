<script setup lang="ts">
/** What a step holds, each part opened on its own: a lesson's lecture, games and problems, or a test. */
const step = defineModel<PathLesson | null>('step', { required: true })
const { t } = useI18n()
const { start, busy } = useStart()
// The name stays while the sheet slides away.
const shown = ref<PathLesson | null>(null)
watch(step, (l) => { if (l) shown.value = l })
const open = computed({ get: () => !!step.value, set: (v) => { if (!v) step.value = null } })
const rows = computed(() => {
  const x = shown.value?.parts
  if (!x) return []
  return [
    ...(x.videos || x.notes ? [{ key: 'lecture' as const, icon: 'i-lucide-circle-play', label: t('g.map.lecture'), sub: x.videos ? t('g.map.nVid', { n: x.videos }) : t('g.map.notes') }] : []),
    ...(x.games ? [{ key: 'games' as const, icon: 'i-lucide-blocks', label: t('g.map.games'), sub: t('g.map.gamesSub') }] : []),
    ...(x.problems ? [{ key: 'problems' as const, icon: 'i-lucide-pencil-line', label: t('g.map.exercises'), sub: t('g.map.nEx', { n: x.problems }) }] : []),
    ...(x.test?.questions ? [{ key: 'test' as const, icon: 'i-lucide-timer', label: t('g.map.test'), sub: t('g.map.nTest', { n: x.test.questions, m: x.test.minutes }) }] : [])
  ]
})
async function go(part: 'lecture' | 'games' | 'problems' | 'test') {
  const l = shown.value
  if (!l) return
  if (part === 'lecture') return navigateTo(`/app/lesson/${l.id}`)
  if (part === 'games') return navigateTo(`/app/play/${l.id}`)
  if (part === 'test') return start({ mode: 'test', lessonId: l.id })
  return start({ mode: 'lesson', lessonId: l.id, ...(l.state === 'done' && !l.parts.openTry ? { again: true } : {}) })
}
const spins = (part: string) => busy.value === (part === 'test' ? 'test' : 'lesson') && (part === 'test' || part === 'problems')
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
      :data-testid="`part-${r.key}`"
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
        :name="spins(r.key) ? 'i-lucide-loader-circle' : 'i-lucide-chevron-right'"
        class="size-5 text-muted"
        :class="spins(r.key) ? 'animate-spin' : ''"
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
