<script setup lang="ts">
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('nav2.tests'), robots: 'noindex' })

interface MockList {
  template: { timeMin: number, sections: TemplateSection[], scale: TemplateScale, length: number }
  tests: {
    id: number
    title: string
    kind: string
    questions: number
    takers: number
    attempts: number
    best: { id: number, scaled: number, band: string | null } | null
    last: { id: number, scaled: number, at: string } | null
    open: { id: number, deadline: string } | null
  }[]
}
const { data } = await useFetch<MockList>('/api/mocks')
const { start, busy } = useStart()
const tab = ref<'all' | 'mock' | 'predicted' | 'mine'>('all')
const tabs = computed(() => [
  { label: t('mocks.tabAll'), value: 'all' },
  { label: t('mocks.tabMock'), value: 'mock' },
  { label: t('mocks.tabPredicted'), value: 'predicted' },
  { label: t('mocks.tabMine'), value: 'mine' }
])
const shown = computed(() => (data.value?.tests ?? []).filter((m) => {
  if (tab.value === 'mine') return m.attempts > 0 || !!m.open
  if (tab.value === 'all') return true
  return m.kind === tab.value
}))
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
      <StudentNavbar :title="t('nav2.tests')" />
      <UDashboardToolbar>
        <UTabs
          v-model="tab"
          :items="tabs"
          :content="false"
          variant="pill"
          size="md"
          class="w-full sm:w-auto"
          data-testid="test-tabs"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-6xl space-y-6">
        <UCard :ui="{ root: 'bg-primary ring-0 game:ring-0 text-inverted game:shadow-[0_6px_0_0_var(--ui-color-primary-700)]', body: 'flex items-center gap-5 p-5 sm:p-7' }">
          <div class="flex-1 space-y-3">
            <UBadge
              :label="t('mocks.free')"
              icon="i-lucide-gift"
              color="warning"
              variant="solid"
            />
            <h2 class="text-2xl font-extrabold sm:text-3xl">
              {{ t('mocks.headTitle') }}
            </h2>
            <p class="max-w-xl font-semibold opacity-90">
              {{ t('mocks.headDesc', { n: data?.template.length ?? 45, min: data?.template.timeMin ?? 150 }) }}
            </p>
            <div class="flex flex-wrap gap-2">
              <UBadge
                v-for="s in sections"
                :key="s.from"
                :label="`${s.from}–${s.to} · ${t('mocks.pts', { n: s.points })}`"
                color="neutral"
                variant="solid"
                class="bg-white/20 text-inverted"
              />
              <UBadge
                :label="t('mocks.pass', { n: data?.template.scale.pass ?? 46, max: data?.template.scale.max ?? 75 })"
                color="success"
                variant="solid"
              />
            </div>
          </div>
          <img
            src="/img/mock.webp"
            alt=""
            class="hidden size-40 shrink-0 object-contain sm:block"
          >
        </UCard>

        <UPageGrid class="gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <UCard
            v-for="m in shown"
            :key="m.id"
            :ui="{ body: 'flex h-full flex-col gap-4' }"
            :data-testid="`mock-${m.id}`"
          >
            <div class="flex items-start gap-3">
              <UAvatar
                :icon="m.kind === 'predicted' ? 'i-lucide-sparkles' : 'i-lucide-clipboard-check'"
                size="xl"
                :ui="{ root: m.kind === 'predicted' ? 'bg-secondary-400 rounded-xl' : 'bg-primary rounded-xl', icon: m.kind === 'predicted' ? 'text-secondary-950' : 'text-inverted' }"
              />
              <div class="min-w-0 flex-1">
                <h3 class="font-extrabold leading-snug text-highlighted">
                  {{ m.title }}
                </h3>
                <p class="text-sm text-muted">
                  {{ m.kind === 'predicted' ? t('mocks.kindPredicted') : t('mocks.kindMock') }}
                </p>
              </div>
              <UBadge
                :label="t('mocks.freeShort')"
                color="success"
                variant="soft"
              />
            </div>
            <div class="grid grid-cols-3 gap-2 text-center">
              <div class="rounded-xl bg-elevated px-2 py-2">
                <p class="font-extrabold text-highlighted tabular">
                  {{ m.questions }}
                </p>
                <p class="text-xs text-muted">
                  {{ t('mocks.qShort') }}
                </p>
              </div>
              <div class="rounded-xl bg-elevated px-2 py-2">
                <p class="font-extrabold text-highlighted tabular">
                  {{ data?.template.timeMin ?? 150 }}
                </p>
                <p class="text-xs text-muted">
                  {{ t('mocks.minShort') }}
                </p>
              </div>
              <div class="rounded-xl bg-elevated px-2 py-2">
                <p class="font-extrabold text-highlighted tabular">
                  {{ m.takers }}
                </p>
                <p class="text-xs text-muted">
                  {{ t('mocks.takers') }}
                </p>
              </div>
            </div>
            <div class="flex flex-1 flex-wrap content-start gap-2">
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
                icon="i-lucide-medal"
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
                icon="i-lucide-file-chart-column"
                color="neutral"
                variant="outline"
                :to="`/app/results/${m.last.id}`"
                :aria-label="t('mocks.lastResult')"
              />
            </div>
          </UCard>
        </UPageGrid>
        <UEmpty
          v-if="data && !shown.length"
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
