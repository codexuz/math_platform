<script setup lang="ts">
/**
 * A finished test: the score, sections and weak topics, then every question as it was on the
 * paper, coloured right and wrong, with its explanation behind a Show button. Straight after a
 * test (?rate=1) it asks for a star rating and flies the XP earned into the top bar.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()

interface Item {
  n: number
  question: PublicQuestion
  topic: string
  givenRaw: Given | null
  key: string | string[] | Record<string, string> | null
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
  testId: number | null
  /** A topic's test: its course, to go back to. */
  lesson: { course: { slug: string, title: string }, title: string } | null
  template: string | null
  sections: { label: string, from: number, to: number, count: number }[]
  rated: number | null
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
/** Where back goes: a topic's test to its course's Testlar tab, a mock to the mocks. */
const backTo = computed(() => data.value?.lesson ? `/app/lessons/${data.value.lesson.course.slug}?tab=tests` : '/app/mocks')
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title || t('res.title'), robots: 'noindex' })
const { start, busy } = useStart()

const percent = computed(() => Math.round(data.value?.score?.scaled ?? (data.value?.total ? (data.value.correct / data.value.total) * 100 : 0)))
const tone = (n: number) => (n >= 70 ? 'success' : n >= 40 ? 'warning' : 'error') as 'success' | 'warning' | 'error'
const mins = computed(() => Math.max(1, Math.round((data.value?.seconds ?? 0) / 60)))
const counts = computed(() => ({
  wrong: data.value?.items.filter(i => !i.correct && !i.blank).length ?? 0,
  blank: data.value?.items.filter(i => i.blank).length ?? 0
}))
const mood = computed(() => (percent.value >= 70 ? 'great' : percent.value >= 40 ? 'good' : 'low'))

const filter = ref<'all' | 'wrong' | 'blank'>('all')
const chips = computed(() => [
  { value: 'all' as const, label: t('res.all'), n: data.value?.items.length ?? 0 },
  { value: 'wrong' as const, label: t('res.wrong'), n: counts.value.wrong },
  { value: 'blank' as const, label: t('res.blank'), n: counts.value.blank }
])
const shown = computed(() => (data.value?.items ?? []).filter(i => filter.value === 'all' || (filter.value === 'blank' ? i.blank : !i.correct && !i.blank)))
const sectionStart = (n: number) => (data.value?.sections.length ?? 0) > 1 ? data.value!.sections.find(s => s.from === n) : undefined
const explained = ref<Record<number, boolean>>({})

// "Explain with AI" on wrong answers, when the admin has switched it on.
const { data: ai } = useFetch<{ explain: boolean, left: number }>('/api/ai/status', { server: false, default: () => ({ explain: false, left: 0 }) })
const aiText = ref<Record<number, string>>({})
const aiBusy = ref<number | null>(null)
const aiError = ref<Record<number, string>>({})
async function askAi(i: Item) {
  aiBusy.value = i.n
  aiError.value[i.n] = ''
  try {
    const r = await $fetch<{ explanation: string, left: number }>('/api/ai/explain', { method: 'POST', body: { attemptId: data.value!.id, questionId: i.question.id, lang: locale.value } })
    aiText.value[i.n] = r.explanation
    ai.value = { explain: true, left: r.left }
  } catch (e) {
    const code = (e as { data?: { statusMessage?: string } }).data?.statusMessage
    aiError.value[i.n] = t(code === 'daily_limit' ? 'res.aiLimit' : 'res.aiError')
    if (code === 'daily_limit') ai.value = { explain: true, left: 0 }
  } finally {
    aiBusy.value = null
  }
}
function cell(i: Item) {
  if (i.correct) return 'bg-success text-white'
  if (i.blank) return 'bg-elevated text-muted'
  if (i.share > 0) return 'bg-warning text-white'
  return 'bg-error text-white'
}
function jump(n: number) {
  filter.value = 'all'
  nextTick(() => document.getElementById(`r-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

// Straight after finishing: ask for stars, and send the XP into the top bar.
const fresh = route.query.rate === '1'
const rateOpen = ref(false)
const xpTile = ref<HTMLElement | null>(null)
const fx = useRewardFx()
// Hold the new XP back from the top bar until it has flown there.
if (import.meta.client && fresh && data.value?.xp) fx.reserve('xp', data.value.xp)
onMounted(() => {
  if (!fresh) return
  router.replace({ query: {} })
  if (data.value?.xp) setTimeout(() => fx.flyXp(xpTile.value, data.value!.xp, { reserved: true }), 500)
  if (percent.value >= 70) setTimeout(() => fx.confetti(), 300)
  if (data.value?.testId && data.value.rated === null) setTimeout(() => { rateOpen.value = true }, data.value?.xp ? 2200 : 600)
})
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
            :to="backTo"
            class="hidden sm:inline-flex"
          />
        </template>
      </StudentNavbar>
    </template>

    <template #body>
      <div
        v-if="data"
        class="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div class="min-w-0 space-y-6">
          <!-- Score -->
          <section
            class="relative overflow-hidden rounded-3xl bg-primary p-6 text-white sm:p-8"
            data-testid="score"
          >
            <div class="relative z-1 flex flex-wrap items-center gap-6">
              <div
                class="relative size-32 shrink-0 rounded-full p-2"
                :style="{ background: `conic-gradient(white ${percent * 3.6}deg, rgb(255 255 255 / .25) 0)` }"
              >
                <div class="flex size-full flex-col items-center justify-center rounded-full bg-primary">
                  <span class="text-4xl font-extrabold tabular">{{ percent }}%</span>
                  <span class="text-xs opacity-80">{{ t('res.score') }}</span>
                </div>
              </div>
              <div class="min-w-0 flex-1 space-y-2 sm:pe-40">
                <p class="text-2xl font-extrabold sm:text-3xl">
                  {{ t(`res.mood.${mood}`) }}
                </p>
                <p class="opacity-90">
                  {{ t('res.summary', { c: data.correct, n: data.total }) }}
                </p>
              </div>
              <img
                :src="percent >= 70 ? '/img/prep/mascot-grad.webp' : '/img/prep/mascot-pencil.webp'"
                alt=""
                class="absolute end-0 -bottom-6 hidden h-40 sm:block"
              >
            </div>
          </section>

          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="rounded-2xl border border-default bg-default p-4">
              <UIcon
                name="i-lucide-circle-check"
                class="size-6 text-success"
              />
              <p class="mt-2 text-xl font-bold text-highlighted tabular">
                {{ data.correct }} / {{ data.total }}
              </p>
              <p class="text-xs text-muted">
                {{ t('res.correct') }}
              </p>
            </div>
            <div class="rounded-2xl border border-default bg-default p-4">
              <UIcon
                name="i-lucide-circle-x"
                class="size-6 text-error"
              />
              <p class="mt-2 text-xl font-bold text-highlighted tabular">
                {{ counts.wrong }}
              </p>
              <p class="text-xs text-muted">
                {{ t('res.wrong') }}
              </p>
            </div>
            <div class="rounded-2xl border border-default bg-default p-4">
              <UIcon
                name="i-lucide-clock-3"
                class="size-6 text-primary"
              />
              <p class="mt-2 text-xl font-bold text-highlighted tabular">
                {{ data.timeMin ? `${mins} / ${data.timeMin}` : mins }} <span class="text-sm font-medium text-muted">{{ t('res.min') }}</span>
              </p>
              <p class="text-xs text-muted">
                {{ t('res.time') }}
              </p>
            </div>
            <div
              ref="xpTile"
              class="rounded-2xl border border-default bg-default p-4"
            >
              <UIcon
                name="i-lucide-zap"
                class="size-6 text-warning"
              />
              <p class="mt-2 text-xl font-bold text-highlighted tabular">
                +{{ data.xp }}
              </p>
              <p class="text-xs text-muted">
                XP
              </p>
            </div>
          </div>

          <section
            v-if="data.score && data.score.bySection.length > 1"
            class="space-y-4 rounded-3xl border border-default bg-default p-6"
          >
            <h2 class="text-lg font-bold text-highlighted">
              {{ t('res.sections') }}
            </h2>
            <div
              v-for="s in data.score.bySection"
              :key="s.label"
              class="space-y-1.5"
            >
              <div class="flex justify-between text-sm">
                <span class="font-semibold text-highlighted">{{ s.label }}</span>
                <span class="text-muted tabular">{{ Math.round(s.points) }} / {{ s.max }}</span>
              </div>
              <UProgress
                :model-value="s.points"
                :max="s.max || 1"
                :color="tone(s.max ? (s.points / s.max) * 100 : 0)"
              />
            </div>
          </section>

          <AdSlot placement="results" />

          <!-- Every question as it was on the paper. -->
          <section class="rounded-3xl border border-default bg-default px-6 py-2 sm:px-10">
            <div class="flex flex-wrap items-center gap-2 pt-6">
              <h2 class="me-auto text-xl font-extrabold text-highlighted">
                {{ t('res.review') }}
              </h2>
              <UButton
                v-for="c in chips"
                :key="c.value"
                :label="`${c.label} · ${c.n}`"
                size="sm"
                :color="filter === c.value ? 'primary' : 'neutral'"
                :variant="filter === c.value ? 'solid' : 'soft'"
                class="rounded-lg"
                @click="filter = c.value"
              />
            </div>
            <div data-testid="review">
              <template
                v-for="i in shown"
                :key="i.n"
              >
                <h3
                  v-if="filter === 'all' && sectionStart(i.n)"
                  class="pt-8 text-lg font-extrabold text-highlighted"
                >
                  {{ sectionStart(i.n)!.label }}
                </h3>
                <article
                  :id="`r-${i.n}`"
                  class="scroll-mt-24 border-b-2 border-dashed border-default py-8 last:border-b-0"
                >
                  <div class="mb-4 flex items-center gap-2">
                    <span
                      class="flex size-7 items-center justify-center rounded-full text-sm font-bold text-white"
                      :class="i.correct ? 'bg-success' : i.blank ? 'bg-accented text-muted!' : 'bg-error'"
                    >
                      <UIcon
                        :name="i.correct ? 'i-lucide-check' : i.blank ? 'i-lucide-minus' : 'i-lucide-x'"
                        class="size-4"
                      />
                    </span>
                    <span class="text-lg font-bold text-highlighted">{{ t('ex.question', { n: i.n }) }}</span>
                    <UBadge
                      :label="i.topic"
                      color="neutral"
                      variant="soft"
                      class="ms-auto hidden sm:inline-flex"
                    />
                  </div>
                  <QuestionView
                    :question="i.question"
                    :model-value="i.givenRaw"
                    disabled
                    with-passage
                    :reveal="{ key: i.key, correct: i.correct }"
                  />
                  <p
                    v-if="!i.key"
                    class="mt-3 text-sm"
                  >
                    <span class="text-muted">{{ t('res.yours') }}: </span>
                    <b :class="i.correct ? 'text-success' : 'text-error'">{{ i.blank ? t('res.noAnswer') : i.given }}</b>
                    <span class="text-muted"> · {{ t('res.right') }}: </span>
                    <MathText
                      :text="i.answer"
                      inline
                      class="font-bold text-success"
                    />
                  </p>
                  <div class="mt-4 rounded-2xl bg-elevated/60 px-5 py-3">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-semibold text-highlighted">{{ t('res.explain') }}</span>
                      <UButton
                        :label="explained[i.n] ? t('res.hide') : t('res.show')"
                        :icon="explained[i.n] ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                        size="sm"
                        color="neutral"
                        variant="outline"
                        class="rounded-lg bg-default"
                        :aria-expanded="!!explained[i.n]"
                        @click="explained[i.n] = !explained[i.n]"
                      />
                    </div>
                    <div
                      v-if="explained[i.n]"
                      class="mt-3 space-y-2 border-t border-default pt-3 text-sm"
                    >
                      <p>
                        <span class="text-muted">{{ t('res.right') }}: </span>
                        <MathText
                          :text="i.answer"
                          inline
                          class="font-semibold text-highlighted"
                        />
                      </p>
                      <MathText
                        v-if="i.solution"
                        :text="i.solution"
                      />
                      <div
                        v-if="ai.explain && !i.correct && !data?.lesson"
                        class="pt-1"
                        data-testid="ai-explain"
                      >
                        <div
                          v-if="aiText[i.n]"
                          class="flex gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3"
                        >
                          <img
                            src="/img/mascot-think.webp"
                            alt=""
                            class="size-10 shrink-0"
                          >
                          <MathText
                            :text="aiText[i.n]!"
                            class="text-sm"
                          />
                        </div>
                        <div
                          v-else
                          class="flex flex-wrap items-center gap-3"
                        >
                          <UButton
                            :label="t('res.aiExplain')"
                            icon="i-lucide-sparkles"
                            size="sm"
                            variant="soft"
                            class="rounded-lg"
                            :loading="aiBusy === i.n"
                            :disabled="!ai.left || (aiBusy !== null && aiBusy !== i.n)"
                            @click="askAi(i)"
                          />
                          <span class="text-xs text-muted">{{ aiError[i.n] || (ai.left ? t('res.aiLeft', { n: ai.left }) : t('res.aiLimit')) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </template>
              <UEmpty
                v-if="!shown.length"
                icon="i-lucide-party-popper"
                :title="t('res.nothing')"
                variant="naked"
                class="py-10"
              />
            </div>
          </section>
        </div>

        <!-- Sidebar: answer map, weak topics, what next. -->
        <aside class="space-y-4 self-start lg:sticky lg:top-4">
          <div class="rounded-2xl border border-default bg-default p-5">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-highlighted">{{ t('res.map') }}</span>
              <span class="tabular"><b class="text-highlighted">{{ data.correct }}</b><span class="text-muted">/{{ data.total }}</span></span>
            </div>
            <div class="mt-4 grid grid-cols-6 gap-2">
              <button
                v-for="i in data.items"
                :key="i.n"
                type="button"
                class="mx-auto flex size-10 items-center justify-center rounded-full text-sm font-semibold tabular transition hover:scale-105"
                :class="cell(i)"
                :aria-label="t('ex.goTo', { n: i.n })"
                @click="jump(i.n)"
              >
                {{ i.n }}
              </button>
            </div>
            <div class="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span class="flex items-center gap-1.5"><span class="size-3 rounded-full bg-success" />{{ t('res.correct') }}</span>
              <span class="flex items-center gap-1.5"><span class="size-3 rounded-full bg-error" />{{ t('res.wrong') }}</span>
              <span class="flex items-center gap-1.5"><span class="size-3 rounded-full bg-accented" />{{ t('res.blank') }}</span>
            </div>
          </div>

          <div
            v-if="data.topics.length"
            class="space-y-3 rounded-2xl border border-default bg-default p-5"
          >
            <p class="font-semibold text-highlighted">
              {{ t('res.topics') }}
            </p>
            <div
              v-for="tp in data.topics.slice(0, 6)"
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
                  :color="tone(tp.accuracy)"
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
          </div>

          <UButton
            v-if="counts.wrong + counts.blank"
            :label="t('res.drill')"
            icon="i-lucide-rotate-ccw"
            block
            size="xl"
            class="game"
            :loading="busy === 'mistakes'"
            @click="start({ mode: 'mistakes' })"
          />
          <div class="grid grid-cols-2 gap-3">
            <UButton
              :label="t('res.newTest')"
              icon="i-lucide-file-plus-2"
              :to="backTo"
              color="neutral"
              variant="outline"
              size="lg"
              block
            />
            <UButton
              :label="t('res.home')"
              icon="i-lucide-house"
              to="/app/exam"
              color="neutral"
              variant="outline"
              size="lg"
              block
            />
          </div>
        </aside>
      </div>

      <ExamRateModal
        v-if="data?.testId"
        v-model:open="rateOpen"
        :test-id="data.testId"
      />
    </template>
  </UDashboardPanel>
</template>
