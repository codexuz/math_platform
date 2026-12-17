<script setup lang="ts">
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('app.mocks'), robots: 'noindex' })

interface MockList {
  template: { timeMin: number, sections: TemplateSection[], scale: TemplateScale, length: number }
  tests: {
    id: number
    title: string
    kind: string
    questions: number
    attempts: number
    best: { id: number, scaled: number, band: string | null } | null
    last: { id: number, scaled: number, at: string } | null
    open: { id: number, deadline: string } | null
  }[]
}
const { data } = await useFetch<MockList>('/api/mocks')
const { start, busy } = useStart()
const startOpen = ref<number | null>(null)
const chosen = computed(() => data.value?.tests.find(x => x.id === startOpen.value))

const sections = computed(() => {
  const s = data.value?.template.sections ?? []
  return s.map(x => ({ ...x, count: x.to - x.from + 1 }))
})
const rules = computed(() => [
  { icon: 'i-lucide-timer', text: t('mocks.rule1', { min: data.value?.template.timeMin ?? 150 }) },
  { icon: 'i-lucide-save', text: t('mocks.rule2') },
  { icon: 'i-lucide-flag', text: t('mocks.rule3') },
  { icon: 'i-lucide-chart-column', text: t('mocks.rule4') }
])
</script>

<template>
  <UDashboardPanel id="mocks">
    <template #header>
      <StudentNavbar :title="t('app.mocks')" />
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-6xl space-y-6">
        <UPageCard
          :title="t('mocks.headTitle')"
          :description="t('mocks.headDesc', { n: data?.template.length ?? 45, min: data?.template.timeMin ?? 150 })"
          icon="i-lucide-clipboard-check"
          variant="subtle"
          orientation="horizontal"
        >
          <div class="flex flex-wrap gap-2">
            <UBadge
              v-for="s in sections"
              :key="s.from"
              :label="`${s.from}–${s.to} · ${pickLang(s.label, locale)} · ${t('mocks.pts', { n: s.points })}`"
              color="neutral"
              variant="outline"
              size="lg"
            />
            <UBadge
              :label="t('mocks.pass', { n: data?.template.scale.pass ?? 46, max: data?.template.scale.max ?? 75 })"
              color="success"
              variant="soft"
              size="lg"
            />
          </div>
        </UPageCard>

        <UPageGrid class="gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <UPageCard
            v-for="m in data?.tests ?? []"
            :key="m.id"
            :title="m.title"
            :description="t('mocks.meta', { n: m.questions, min: data?.template.timeMin ?? 150 })"
            variant="outline"
            :data-testid="`mock-${m.id}`"
          >
            <div class="space-y-4">
              <div class="flex flex-wrap gap-2">
                <UBadge
                  v-if="m.open"
                  :label="t('mocks.inProgress')"
                  color="warning"
                  variant="soft"
                  icon="i-lucide-timer"
                />
                <UBadge
                  v-if="m.best"
                  :label="t('mocks.best', { n: m.best.scaled.toFixed(1) }) + (m.best.band ? ` · ${m.best.band}` : '')"
                  color="success"
                  variant="soft"
                />
                <UBadge
                  v-if="m.attempts"
                  :label="t('mocks.attempts', { n: m.attempts })"
                  color="neutral"
                  variant="subtle"
                />
                <UBadge
                  v-if="!m.attempts && !m.open"
                  :label="t('mocks.new')"
                  color="primary"
                  variant="subtle"
                />
              </div>
              <div class="flex gap-2">
                <UButton
                  v-if="m.open"
                  :label="t('mocks.resume')"
                  icon="i-lucide-play"
                  color="warning"
                  :to="`/app/mocks/${m.open.id}`"
                  class="flex-1"
                  block
                />
                <UButton
                  v-else
                  :label="m.attempts ? t('mocks.retake') : t('mocks.start')"
                  icon="i-lucide-play"
                  class="flex-1"
                  block
                  :loading="busy === `mock${m.id}`"
                  @click="startOpen = m.id"
                />
                <UButton
                  v-if="m.last"
                  :label="shortDate(m.last.at, locale)"
                  icon="i-lucide-file-chart-column"
                  color="neutral"
                  variant="outline"
                  :to="`/app/results/${m.last.id}`"
                  :aria-label="t('mocks.lastResult')"
                />
              </div>
            </div>
          </UPageCard>
        </UPageGrid>
        <UEmpty
          v-if="data && !data.tests.length"
          icon="i-lucide-clipboard-x"
          :title="t('mocks.none')"
        />
      </div>

      <UModal
        :open="startOpen !== null"
        :title="chosen?.title"
        :description="t('mocks.rulesTitle')"
        @update:open="v => { if (!v) startOpen = null }"
      >
        <template #body>
          <div class="space-y-4">
            <UPageFeature
              v-for="(r, i) in rules"
              :key="i"
              :icon="r.icon"
              :description="r.text"
            />
          </div>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              :label="t('prac.stay')"
              color="neutral"
              variant="ghost"
              @click="startOpen = null"
            />
            <UButton
              :label="t('mocks.go')"
              icon="i-lucide-play"
              :loading="busy !== null"
              data-testid="mock-go"
              @click="chosen && start({ mode: 'mock', testId: chosen.id }, `mock${chosen.id}`)"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
