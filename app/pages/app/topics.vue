<script setup lang="ts">
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('nav2.topics'), robots: 'noindex' })

interface Topic { id: number, name: string, grades: [number, number], count: number, level: number, seen: number, accuracy: number | null }
interface Strand { id: number, name: string, count: number, level: number, topics: Topic[] }
const { data } = await useFetch<Strand[]>('/api/topics', { query: { lang: locale } })
const { start, busy } = useStart()

const filter = ref<'all' | 'weak' | 'new'>('all')
const filters = computed(() => [
  { label: t('topics.all'), value: 'all' },
  { label: t('topics.weak'), value: 'weak' },
  { label: t('topics.new'), value: 'new' }
])
const strands = computed(() => (data.value ?? []).map(s => ({
  ...s,
  topics: s.topics.filter(tp => filter.value === 'all' || (filter.value === 'new' ? !tp.seen : tp.seen && tp.level < 0.6))
})).filter(s => s.topics.length))

const color = (l: number) => (l >= 0.7 ? 'success' : l >= 0.4 ? 'warning' : 'error') as 'success' | 'warning' | 'error'
</script>

<template>
  <UDashboardPanel id="topics">
    <template #header>
      <StudentNavbar :title="t('nav2.topics')" />
      <UDashboardToolbar>
        <UTabs
          v-model="filter"
          :items="filters"
          :content="false"
          size="sm"
          variant="link"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-6xl space-y-8">
        <div class="grid gap-4 sm:grid-cols-2">
          <UCard :ui="{ root: 'bg-primary ring-0 game:ring-0 text-inverted', body: 'flex items-center gap-4' }">
            <img
              src="/img/game/mascot-fire.webp"
              alt=""
              class="size-20 shrink-0"
            >
            <div class="flex-1 space-y-2">
              <p class="text-lg font-extrabold">
                {{ t('practice.mix') }}
              </p>
              <p class="text-sm opacity-85">
                {{ t('practice.mixText') }}
              </p>
              <UButton
                :label="t('app.go')"
                color="neutral"
                variant="solid"
                class="bg-white text-primary hover:bg-white/90 game:shadow-[0_4px_0_0_rgb(0_0_0/0.18)]"
                :loading="busy === 'daily'"
                data-testid="mix"
                @click="start({ mode: 'daily' }, 'daily')"
              />
            </div>
          </UCard>
          <UCard :ui="{ body: 'flex items-center gap-4' }">
            <img
              src="/img/game/mascot-oops.webp"
              alt=""
              class="size-20 shrink-0"
            >
            <div class="flex-1 space-y-2">
              <p class="text-lg font-extrabold text-highlighted">
                {{ t('practice.mistakes') }}
              </p>
              <p class="text-sm text-muted">
                {{ t('practice.mistakesText') }}
              </p>
              <div class="flex flex-wrap gap-2">
                <UButton
                  :label="t('app.go')"
                  color="error"
                  :loading="busy === 'mistakes'"
                  @click="start({ mode: 'mistakes' }, 'mistakes')"
                />
                <UButton
                  :label="t('common.view')"
                  color="neutral"
                  variant="outline"
                  to="/app/mistakes"
                />
              </div>
            </div>
          </UCard>
        </div>

        <UEmpty
          v-if="!strands.length"
          icon="i-lucide-search-x"
          :title="t('topics.none')"
        />
        <section
          v-for="s in strands"
          :key="s.id"
          class="space-y-3"
        >
          <div class="flex items-center gap-3">
            <h2 class="text-lg font-bold text-highlighted">
              {{ s.name }}
            </h2>
            <UBadge
              :label="t('topics.questions', { n: s.count })"
              color="neutral"
              variant="subtle"
            />
            <UProgress
              :model-value="Math.round(s.level * 100)"
              size="sm"
              class="ms-auto max-w-40"
            />
          </div>
          <UPageGrid class="gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            <UPageCard
              v-for="tp in s.topics"
              :key="tp.id"
              :title="tp.name"
              variant="outline"
              :ui="{ container: 'p-4 sm:p-5 gap-3' }"
              :data-testid="`topic-${tp.id}`"
            >
              <template #description>
                <span class="text-xs">{{ t('exams.grades', { from: tp.grades[0], to: tp.grades[1] }) }} · {{ t('topics.questions', { n: tp.count }) }}</span>
              </template>
              <div class="flex items-center gap-3">
                <div class="flex-1 space-y-1">
                  <UProgress
                    :model-value="Math.round(tp.level * 100)"
                    size="sm"
                    :color="tp.seen ? color(tp.level) : 'neutral'"
                  />
                  <p class="text-xs text-muted">
                    {{ tp.seen ? t('topics.mastery', { n: Math.round(tp.level * 100), acc: tp.accuracy ?? 0 }) : t('topics.notStarted') }}
                  </p>
                </div>
                <UButton
                  :label="t('app.go')"
                  icon="i-lucide-play"
                  size="sm"
                  :variant="tp.seen ? 'soft' : 'solid'"
                  :disabled="!tp.count"
                  :loading="busy === `topic${tp.id}`"
                  @click="start({ mode: 'topic', topicId: tp.id }, `topic${tp.id}`)"
                />
              </div>
            </UPageCard>
          </UPageGrid>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
