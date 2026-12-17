<script setup lang="ts">
/**
 * Learn: subject tiles for the student's school (Maths, Critical thinking, English), a card that
 * suggests what to do next, and each strand as a fold-out list of numbered topics on a line.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('nav2.topics'), robots: 'noindex' })

type Subject = 'maths' | 'thinking' | 'english'
interface Topic { id: number, name: string, grades: [number, number], count: number, level: number, seen: number, accuracy: number | null }
interface Strand { id: number, name: string, subject: Subject, count: number, level: number, topics: Topic[] }
const { data } = await useFetch<Strand[]>('/api/topics', { query: { lang: locale } })
const { start, busy } = useStart()

const MASTERED = 0.7
const ART: Record<Subject, string> = { maths: '/img/prep/sec-maths.webp', thinking: '/img/prep/sec-thinking.webp', english: '/img/prep/sec-english.webp' }
const subjects = computed(() => (['maths', 'thinking', 'english'] as Subject[]).map((key) => {
  const topics = (data.value ?? []).filter(s => s.subject === key).flatMap(s => s.topics)
  const done = topics.filter(tp => tp.level >= MASTERED).length
  return { key, topics: topics.length, pct: topics.length ? Math.round((done / topics.length) * 100) : 0 }
}).filter(s => s.topics))
const subject = ref<Subject>('maths')
const strands = computed(() => (data.value ?? []).filter(s => s.subject === subject.value))
const openStrand = ref<number | null>(strands.value[0]?.id ?? null)
watch(subject, () => { openStrand.value = strands.value[0]?.id ?? null })

/** Next step: a topic started but not mastered, else the first one not started. */
const next = computed(() => {
  const all = (data.value ?? []).flatMap(s => s.topics.filter(tp => tp.count))
  return all.find(tp => tp.seen && tp.level < MASTERED) ?? all.find(tp => !tp.seen) ?? all[0]
})
const mastered = (s: Strand) => s.topics.filter(tp => tp.level >= MASTERED).length
</script>

<template>
  <UDashboardPanel id="topics">
    <template #header>
      <StudentNavbar :title="t('nav2.topics')" />
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-6xl space-y-6">
        <div class="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <div class="space-y-4">
            <div class="grid grid-cols-3 gap-3">
              <button
                v-for="s in subjects"
                :key="s.key"
                type="button"
                class="flex flex-col items-start gap-2 rounded-2xl border-2 bg-default p-3 text-start transition sm:p-4"
                :class="subject === s.key ? 'border-primary bg-primary/5 shadow-[0_4px_0_0_var(--ui-color-primary-200)]' : 'border-default hover:border-accented'"
                :aria-pressed="subject === s.key"
                :data-testid="`subject-${s.key}`"
                @click="subject = s.key"
              >
                <img
                  :src="ART[s.key]"
                  alt=""
                  class="size-12 object-contain sm:size-16"
                >
                <span
                  class="font-bold"
                  :class="subject === s.key ? 'text-primary' : 'text-highlighted'"
                >{{ t(`learn.subject.${s.key}`) }}</span>
                <span class="text-xs text-muted">{{ t('learn.nTopics', { n: s.topics }) }} · {{ s.pct }}%</span>
                <UProgress
                  :model-value="s.pct"
                  size="xs"
                  class="w-full"
                />
              </button>
            </div>
            <div class="flex flex-wrap gap-2">
              <UButton
                :label="t('learn.nTopics', { n: strands.reduce((n, s) => n + s.topics.length, 0) })"
                icon="i-lucide-book-open"
                color="primary"
                variant="soft"
                class="ring-1 ring-primary/40"
              />
              <UButton
                :label="t('practice.mix')"
                icon="i-lucide-shuffle"
                color="neutral"
                variant="outline"
                :loading="busy === 'daily'"
                data-testid="mix"
                @click="start({ mode: 'daily' }, 'daily')"
              />
              <UButton
                :label="t('practice.mistakes')"
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="outline"
                :loading="busy === 'mistakes'"
                @click="start({ mode: 'mistakes' }, 'mistakes')"
              />
            </div>
          </div>

          <!-- What to do next, said by the mascot. -->
          <div
            v-if="next"
            class="overflow-hidden rounded-2xl border border-default bg-default"
          >
            <div class="relative flex h-36 items-end justify-end bg-warning/15 px-4">
              <p class="absolute start-4 top-4 max-w-[55%] rounded-2xl rounded-bl-none bg-default p-3 text-sm font-medium text-highlighted shadow-sm">
                {{ t('learn.say', { topic: next.name }) }}
              </p>
              <img
                src="/img/prep/mascot-pencil.webp"
                alt=""
                class="h-32"
              >
            </div>
            <div class="space-y-3 p-4">
              <div class="flex items-center justify-between gap-2 text-sm">
                <span class="truncate font-semibold text-highlighted">{{ next.name }}</span>
                <span class="text-muted tabular">{{ Math.round(next.level * 100) }}%</span>
              </div>
              <UProgress
                :model-value="Math.round(next.level * 100)"
                size="sm"
                color="warning"
              />
              <UButton
                :label="next.seen ? t('learn.continue') : t('learn.start')"
                color="warning"
                size="lg"
                block
                class="game"
                :loading="busy === `topic${next.id}`"
                @click="start({ mode: 'topic', topicId: next.id }, `topic${next.id}`)"
              />
            </div>
          </div>
        </div>

        <UEmpty
          v-if="!strands.length"
          icon="i-lucide-search-x"
          :title="t('topics.none')"
        />
        <div class="columns-1 gap-4 lg:columns-2">
          <section
            v-for="(s, si) in strands"
            :key="s.id"
            class="mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-elevated/70"
            :data-testid="`strand-${s.id}`"
          >
            <button
              type="button"
              class="flex w-full items-stretch text-start"
              :aria-expanded="openStrand === s.id"
              @click="openStrand = openStrand === s.id ? null : s.id"
            >
              <div class="min-w-0 flex-1 space-y-1 p-4">
                <p class="font-bold text-highlighted">
                  {{ s.name }}
                </p>
                <p class="text-sm text-muted">
                  {{ t('learn.strandMeta', { n: si + 1, k: s.topics.length, q: s.count }) }}
                </p>
                <div class="flex items-center gap-3 pt-1">
                  <UProgress
                    :model-value="mastered(s)"
                    :max="s.topics.length || 1"
                    size="xs"
                    class="max-w-56"
                  />
                  <span class="text-xs text-muted tabular">{{ mastered(s) }}/{{ s.topics.length }}</span>
                </div>
              </div>
              <span class="flex w-16 items-center justify-center border-s border-default">
                <UIcon
                  name="i-lucide-chevron-down"
                  class="size-5 text-muted transition-transform"
                  :class="openStrand === s.id ? 'rotate-180' : ''"
                />
              </span>
            </button>
            <ol
              v-if="openStrand === s.id"
              class="border-t border-default px-4 py-3"
            >
              <li
                v-for="(tp, i) in s.topics"
                :key="tp.id"
                class="relative flex gap-4 pb-3 last:pb-0"
                :data-testid="`topic-${tp.id}`"
              >
                <span
                  v-if="i < s.topics.length - 1"
                  class="absolute start-[1.1rem] top-9 bottom-0 w-0.5"
                  :class="tp.level >= MASTERED ? 'bg-success' : 'bg-accented'"
                />
                <span
                  class="relative flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold"
                  :class="tp.level >= MASTERED ? 'border-success bg-success text-white' : tp.seen ? 'border-primary bg-default text-primary' : 'border-accented bg-default text-muted'"
                >
                  <UIcon
                    v-if="tp.level >= MASTERED"
                    name="i-lucide-check"
                    class="size-4"
                  />
                  <template v-else>{{ i + 1 }}</template>
                </span>
                <button
                  type="button"
                  class="min-w-0 flex-1 py-0.5 text-start"
                  :disabled="!tp.count || !!busy"
                  @click="start({ mode: 'topic', topicId: tp.id }, `topic${tp.id}`)"
                >
                  <span class="block font-medium text-highlighted">{{ tp.name }}</span>
                  <span class="text-xs text-muted">
                    <UIcon
                      v-if="busy === `topic${tp.id}`"
                      name="i-lucide-loader-circle"
                      class="size-3 animate-spin"
                    />
                    {{ tp.seen ? t('learn.progress', { n: Math.round(tp.level * 100), acc: tp.accuracy ?? 0 }) : t('learn.start') }}
                  </span>
                </button>
              </li>
            </ol>
          </section>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
