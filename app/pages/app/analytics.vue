<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('app.analytics'), robots: 'noindex' })

interface Analytics {
  days: { day: string, solved: number, correct: number, minutes: number, xp: number }[]
  mocks: { id: number, title: string, at: string, scaled: number, band: string | null, raw: number, max: number }[]
  types: { type: QuestionType, answered: number, accuracy: number }[]
  topics: { id: number, name: string, level: number, seen: number, accuracy: number }[]
}
const { data } = await useFetch<Analytics>('/api/stats/analytics', { query: { lang: locale } })
const { start, busy } = useStart()
const { data: me } = useMe()

const days = computed(() => (data.value?.days ?? []).map(d => ({ ...d, label: shortDate(d.day, locale.value), wrong: d.solved - d.correct })))
const mocks = computed(() => (data.value?.mocks ?? []).map(m => ({ ...m, label: shortDate(m.at, locale.value) })))
const totals = computed(() => {
  const d = data.value?.days ?? []
  const solved = d.reduce((n, x) => n + x.solved, 0)
  const correct = d.reduce((n, x) => n + x.correct, 0)
  return [
    { label: t('ana.solved30'), value: solved, icon: 'i-lucide-circle-check' },
    { label: t('app.accuracy'), value: solved ? `${Math.round((correct / solved) * 100)}%` : '—', icon: 'i-lucide-target' },
    { label: t('ana.minutes'), value: d.reduce((n, x) => n + x.minutes, 0), icon: 'i-lucide-clock' },
    { label: t('ana.bestStreak'), value: me.value?.bestStreak ?? 0, icon: 'i-lucide-flame' }
  ]
})
const color = (n: number) => (n >= 70 ? 'success' : n >= 40 ? 'warning' : 'error') as 'success' | 'warning' | 'error'

const columns = computed<TableColumn<Analytics['topics'][number]>[]>(() => [
  { accessorKey: 'name', header: t('ana.topic') },
  { accessorKey: 'level', header: t('ana.mastery') },
  { accessorKey: 'seen', header: t('ana.answered'), meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { accessorKey: 'accuracy', header: t('app.accuracy'), cell: ({ row }) => `${row.original.accuracy}%`, meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { id: 'go', header: () => h('span', { class: 'sr-only' }, t('app.toPractice')) }
])
</script>

<template>
  <UDashboardPanel id="analytics">
    <template #header>
      <StudentNavbar :title="t('app.analytics')" />
    </template>

    <template #body>
      <div class="mx-auto grid w-full max-w-6xl gap-4 lg:grid-cols-2 lg:gap-6">
        <UPageGrid class="grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-2 lg:grid-cols-4">
          <UPageCard
            v-for="s in totals"
            :key="s.label"
            :icon="s.icon"
            :description="s.label"
            variant="subtle"
            :ui="{ container: 'p-4 sm:p-5 gap-1', description: 'text-xs' }"
          >
            <template #title>
              <span class="text-2xl font-bold tabular">{{ s.value }}</span>
            </template>
          </UPageCard>
        </UPageGrid>

        <UCard class="lg:col-span-2">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ t('ana.activity') }}
            </h2>
          </template>
          <UChart
            type="bar"
            :data="days"
            index="label"
            :categories="[{ key: 'correct', label: t('ana.correct'), color: 'var(--ui-success)' }, { key: 'wrong', label: t('ana.wrong'), color: 'var(--ui-error)' }]"
            stacked
            legend
            :height="220"
          />
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ t('ana.mocks') }}
            </h2>
          </template>
          <UChart
            v-if="mocks.length"
            type="line"
            :data="mocks"
            index="label"
            :categories="[{ key: 'scaled', label: t('home.score') }]"
            :height="220"
            points
          />
          <UEmpty
            v-else
            icon="i-lucide-clipboard-check"
            :title="t('app.noScore')"
            :actions="[{ label: t('app.nextMock'), to: '/app/mocks' }]"
            variant="naked"
            size="sm"
          />
        </UCard>

        <UCard :ui="{ body: 'space-y-4' }">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ t('ana.byType') }}
            </h2>
          </template>
          <div
            v-for="ty in data?.types ?? []"
            :key="ty.type"
            class="space-y-1"
          >
            <div class="flex justify-between text-sm">
              <span class="font-medium text-highlighted">{{ t(`run.type.${ty.type}`) }}</span>
              <span class="text-muted tabular">{{ ty.accuracy }}% · {{ t('ana.nAnswered', { n: ty.answered }) }}</span>
            </div>
            <UProgress
              :model-value="ty.accuracy"
              size="sm"
              :color="color(ty.accuracy)"
            />
          </div>
          <UEmpty
            v-if="!data?.types.length"
            icon="i-lucide-chart-bar"
            :title="t('ana.noData')"
            variant="naked"
            size="sm"
          />
        </UCard>

        <UCard
          class="lg:col-span-2"
          :ui="{ body: 'p-0 sm:p-0' }"
        >
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ t('ana.topics') }}
            </h2>
          </template>
          <UTable
            :data="data?.topics ?? []"
            :columns="columns"
            :empty="t('ana.noData')"
            :ui="{ root: 'rounded-none ring-0' }"
          >
            <template #level-cell="{ row }">
              <div class="flex min-w-32 items-center gap-2">
                <UProgress
                  :model-value="Math.round(row.original.level * 100)"
                  size="sm"
                  :color="color(row.original.level * 100)"
                  class="flex-1"
                />
                <span class="w-9 text-end text-xs text-muted tabular">{{ Math.round(row.original.level * 100) }}%</span>
              </div>
            </template>
            <template #go-cell="{ row }">
              <UButton
                icon="i-lucide-play"
                size="xs"
                variant="soft"
                :aria-label="t('app.toPractice')"
                :loading="busy === `topic${row.original.id}`"
                @click="start({ mode: 'topic', topicId: row.original.id }, `topic${row.original.id}`)"
              />
            </template>
          </UTable>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
