<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui'

definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()

interface Item {
  n: number
  question: PublicQuestion
  topic: string
  givenRaw: Given | null
  key: string | Record<string, string> | null
  given: string
  blank: boolean
  correct: boolean
  share: number
  answer: string
  solution: string
}
interface Result {
  id: number
  mode: string
  title: string
  timeMin: number | null
  startedAt: string
  seconds: number
  correct: number
  total: number
  answered: number
  xp: number
  score: AttemptScore | null
  topics: { topicId: number, name: string, total: number, earned: number, accuracy: number }[]
  items: Item[]
}
const { data, error } = await useFetch<Result>(`/api/attempts/${route.params.id}/result`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title || t('res.title'), robots: 'noindex' })
const { start, busy } = useStart()

const passed = computed(() => !!data.value?.score?.band)
const mins = computed(() => Math.round((data.value?.seconds ?? 0) / 60))
const stats = computed(() => [
  { label: t('res.correct'), value: `${data.value?.correct ?? 0} / ${data.value?.total ?? 0}`, icon: 'i-lucide-circle-check' },
  { label: t('res.answered'), value: `${data.value?.answered ?? 0}`, icon: 'i-lucide-pencil-line' },
  { label: t('res.time'), value: data.value?.timeMin ? `${mins.value} / ${data.value.timeMin} ${t('res.min')}` : `${mins.value} ${t('res.min')}`, icon: 'i-lucide-clock' },
  { label: t('res.xp'), value: `+${data.value?.xp ?? 0}`, icon: 'i-lucide-zap' }
])

const filter = ref<'all' | 'wrong' | 'blank'>('all')
const counts = computed(() => ({
  wrong: data.value?.items.filter(i => !i.correct && !i.blank).length ?? 0,
  blank: data.value?.items.filter(i => i.blank).length ?? 0
}))
const tabs = computed(() => [
  { label: t('res.all'), value: 'all', badge: data.value?.items.length },
  { label: t('res.wrong'), value: 'wrong', badge: counts.value.wrong },
  { label: t('res.blank'), value: 'blank', badge: counts.value.blank }
])
const items = computed<(AccordionItem & { item: Item })[]>(() => (data.value?.items ?? [])
  .filter(i => filter.value === 'all' || (filter.value === 'blank' ? i.blank : !i.correct && !i.blank))
  .map(i => ({
    label: t('run.question', { n: i.n }),
    value: String(i.n),
    icon: i.correct ? 'i-lucide-circle-check' : i.blank ? 'i-lucide-circle-dashed' : i.share > 0 ? 'i-lucide-circle-dot' : 'i-lucide-circle-x',
    item: i
  })))
const iconColor = (i: Item) => (i.correct ? 'text-success' : i.blank ? 'text-dimmed' : i.share > 0 ? 'text-warning' : 'text-error')
const color = (n: number) => (n >= 70 ? 'success' : n >= 40 ? 'warning' : 'error') as 'success' | 'warning' | 'error'
</script>

<template>
  <UDashboardPanel id="result">
    <template #header>
      <StudentNavbar :title="data?.title || t('res.title')">
        <template #right>
          <UButton
            :label="t('res.back')"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            to="/app/mocks"
            class="hidden sm:inline-flex"
          />
        </template>
      </StudentNavbar>
    </template>

    <template #body>
      <div
        v-if="data"
        class="mx-auto grid w-full max-w-6xl gap-4 lg:grid-cols-3 lg:gap-6"
      >
        <UCard
          v-if="data.score"
          class="lg:col-span-2"
          :ui="{ body: 'space-y-5 sm:p-8' }"
          data-testid="score"
        >
          <div class="flex flex-wrap items-center gap-6">
            <div class="space-y-1">
              <span class="text-sm font-medium text-muted">{{ t('res.scaled') }}</span>
              <p class="text-5xl font-bold text-highlighted tabular">
                {{ data.score.scaled.toFixed(1) }}<span class="text-xl font-medium text-muted"> / 75</span>
              </p>
            </div>
            <UBadge
              :label="data.score.band ? t('res.band', { b: data.score.band }) : t('res.noBand')"
              :color="passed ? 'success' : 'warning'"
              size="xl"
              variant="soft"
              :icon="passed ? 'i-lucide-award' : 'i-lucide-trending-up'"
            />
            <img
              :src="passed ? '/img/mascot-cheer.webp' : '/img/mascot-think.webp'"
              alt=""
              class="ms-auto hidden size-24 sm:block"
            >
          </div>
          <UAlert
            :title="passed ? t('res.passTitle') : t('res.failTitle')"
            :description="t('res.rawNote', { raw: data.score.raw.toFixed(1), max: data.score.max })"
            :color="passed ? 'success' : 'info'"
            variant="subtle"
            icon="i-lucide-info"
          />
          <div class="space-y-3">
            <div
              v-for="s in data.score.bySection"
              :key="s.label"
              class="space-y-1"
            >
              <div class="flex justify-between text-sm">
                <span class="font-medium text-highlighted">{{ s.label }}</span>
                <span class="text-muted tabular">{{ s.points.toFixed(1) }} / {{ s.max }}</span>
              </div>
              <UProgress
                :model-value="s.points"
                :max="s.max || 1"
                size="sm"
              />
            </div>
          </div>
        </UCard>

        <UCard :ui="{ body: 'space-y-3' }">
          <UPageGrid class="grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-2">
            <UPageCard
              v-for="s in stats"
              :key="s.label"
              :icon="s.icon"
              :description="s.label"
              variant="soft"
              :ui="{ container: 'p-4 sm:p-4 gap-1', description: 'text-xs' }"
            >
              <template #title>
                <span class="text-lg font-bold tabular">{{ s.value }}</span>
              </template>
            </UPageCard>
          </UPageGrid>
          <UButton
            v-if="counts.wrong + counts.blank"
            :label="t('res.drill')"
            icon="i-lucide-rotate-ccw"
            block
            size="lg"
            :loading="busy === 'mistakes'"
            @click="start({ mode: 'mistakes' })"
          />
        </UCard>

        <UCard
          class="lg:col-span-1 lg:row-span-2 lg:self-start"
          :ui="{ body: 'space-y-4' }"
        >
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ t('res.topics') }}
            </h2>
          </template>
          <div
            v-for="tp in data.topics"
            :key="tp.topicId"
            class="flex items-center gap-3"
          >
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex justify-between gap-2 text-sm">
                <span class="truncate font-medium text-highlighted">{{ tp.name }}</span>
                <span class="text-muted tabular">{{ tp.accuracy }}%</span>
              </div>
              <UProgress
                :model-value="tp.accuracy"
                size="sm"
                :color="color(tp.accuracy)"
              />
            </div>
            <UButton
              icon="i-lucide-play"
              size="xs"
              variant="soft"
              :aria-label="t('app.toPractice')"
              :loading="busy === `topic${tp.topicId}`"
              @click="start({ mode: 'topic', topicId: tp.topicId }, `topic${tp.topicId}`)"
            />
          </div>
        </UCard>

        <UCard
          class="lg:col-span-2"
          :ui="{ body: 'p-0 sm:p-0' }"
        >
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-semibold text-highlighted">
                {{ t('res.review') }}
              </h2>
              <UTabs
                v-model="filter"
                :items="tabs"
                :content="false"
                size="xs"
              />
            </div>
          </template>
          <UAccordion
            :items="items"
            type="multiple"
            :ui="{ item: 'px-4 sm:px-6', trigger: 'gap-3' }"
            data-testid="review"
          >
            <template #leading="{ item }">
              <UIcon
                :name="item.icon!"
                :class="['size-5 shrink-0', iconColor(item.item)]"
              />
            </template>
            <template #default="{ item }">
              <span class="font-medium text-highlighted">{{ item.label }}</span>
              <UBadge
                :label="item.item.topic"
                color="neutral"
                variant="subtle"
                class="ms-1 hidden sm:inline-flex"
              />
            </template>
            <template #body="{ item }">
              <div class="space-y-4 pb-2">
                <QuestionView
                  :question="item.item.question"
                  :model-value="item.item.givenRaw"
                  disabled
                  :reveal="{ key: item.item.key, correct: item.item.correct }"
                />
                <div class="grid gap-2 sm:grid-cols-2">
                  <UAlert
                    :title="t('res.yours')"
                    :description="item.item.blank ? t('res.noAnswer') : item.item.given"
                    :color="item.item.correct ? 'success' : 'error'"
                    variant="subtle"
                  />
                  <UAlert
                    :title="t('res.right')"
                    color="success"
                    variant="subtle"
                  >
                    <template #description>
                      <MathText
                        :text="item.item.answer"
                        inline
                      />
                    </template>
                  </UAlert>
                </div>
                <UCard
                  v-if="item.item.solution"
                  variant="soft"
                >
                  <span class="text-sm font-semibold text-highlighted">{{ t('prac.solution') }}</span>
                  <MathText
                    :text="item.item.solution"
                    class="pt-1 text-sm"
                  />
                </UCard>
              </div>
            </template>
          </UAccordion>
          <UEmpty
            v-if="!items.length"
            icon="i-lucide-party-popper"
            :title="t('res.nothing')"
            variant="naked"
          />
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
