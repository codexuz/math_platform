<script setup lang="ts">
/**
 * A finished test: the score, then a list of its questions, one line each. A question opens as it was
 * on the paper, coloured right and wrong, with its explanation behind a Show button. Straight after a
 * test (?new=1) it flies the XP earned into the top bar. Mock tests show here too, at their own address.
 */
import { gist } from '#shared/utils/rich-text'
import { whenText } from '#shared/utils/when'

definePageMeta({ layout: 'student', middleware: 'auth', alias: '/app/mocks/result/:id' })
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()

const { data, error } = await useFetch<AttemptResult>(`${placeOf(route.path).api}/${route.params.id}/result`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title || t('res.title'), robots: 'noindex' })
const { start, busy } = useStart()

const percent = computed(() => data.value?.percent ?? 0)
const ex = computed(() => data.value?.exercise ?? null)
const mock = computed(() => data.value?.mock ?? null)
/** The exercise after this one, and whether this one may be tried again. */
const { data: detail } = useFetch<ExerciseView>(() => `/api/exercises/${ex.value?.id}`, { immediate: !!ex.value, server: false, lazy: true, query: { lang: locale } })
const more = computed(() => !!detail.value && (detail.value.tries === null || detail.value.used < detail.value.tries))
const headline = computed(() => (!ex.value ? t(`res.mood.${mood.value}`) : t(ex.value.waiting ? 'task.waitingTitle' : ex.value.passed ? 'task.passed' : 'task.failed')))
const backUrl = computed(() => (ex.value ? `/app/exercise/${ex.value.id}` : mock.value ? `/app/mocks/${mock.value.id}` : '/app'))
const mins = computed(() => Math.max(1, Math.round((data.value?.seconds ?? 0) / 60)))
const counts = computed(() => ({
  wrong: data.value?.items.filter(i => !i.correct && !i.blank && !i.waiting).length ?? 0,
  blank: data.value?.items.filter(i => i.blank).length ?? 0
}))
const mood = computed(() => (percent.value >= 70 ? 'great' : percent.value >= 40 ? 'good' : 'low'))

const filter = ref<'all' | 'wrong' | 'blank'>('all')
const chips = computed(() => [
  { value: 'all' as const, label: t('res.all'), n: data.value?.items.length ?? 0 },
  { value: 'wrong' as const, label: t('res.wrong'), n: counts.value.wrong },
  { value: 'blank' as const, label: t('res.blank'), n: counts.value.blank }
].filter(c => c.n))
const shown = computed(() => (data.value?.items ?? []).filter(i => filter.value === 'all' || (filter.value === 'blank' ? i.blank : !i.correct && !i.blank && !i.waiting)))
/** Questions stand closed, one line each, and open as they were answered. */
const opened = ref<Record<number, boolean>>({})
const explained = ref<Record<number, boolean>>({})
/** What a line says beside the number: how it was marked, or the question itself. */
function about(i: ResultItem) {
  if (i.waiting) return t('task.checking')
  if (i.question.type === 'essay') return t('task.share', { n: Math.round(i.share * 100) })
  if (i.question.points > 1) return t('res.points', { n: Math.round(i.share * i.question.points * 10) / 10, max: i.question.points })
  return ''
}

// "Explain with AI" on wrong answers, when the admin has switched it on.
const { data: ai } = useFetch<{ explain: boolean, left: number }>('/api/ai/status', { server: false, default: () => ({ explain: false, left: 0 }) })
const aiText = ref<Record<number, string>>({})
const aiBusy = ref<number | null>(null)
const aiError = ref<Record<number, string>>({})
async function askAi(i: ResultItem) {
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
function cell(i: ResultItem) {
  if (i.waiting) return 'bg-violet-soft text-primary'
  if (i.correct) return 'bg-success text-white'
  if (i.blank) return 'bg-elevated text-muted'
  if (i.share > 0) return 'bg-warning text-white'
  return 'bg-error text-white'
}
function jump(n: number) {
  filter.value = 'all'
  opened.value[n] = true
  nextTick(() => document.getElementById(`r-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

// Straight after finishing: send the XP into the top bar.
const fresh = route.query.new === '1'
const xpTile = ref<HTMLElement | null>(null)
const fx = useRewardFx()
// Hold the new XP back from the top bar until it has flown there.
if (import.meta.client && fresh && data.value?.xp) fx.reserve('xp', data.value.xp)
onMounted(() => {
  if (!fresh) return
  // By its path: a bare query would lead to the page's first address, also from a mock test's.
  router.replace({ path: route.path, query: {} })
  if (data.value?.xp) setTimeout(() => fx.flyXp(xpTile.value, data.value!.xp, { reserved: true }), 500)
  if (percent.value >= 70) setTimeout(() => fx.confetti(), 300)
})
</script>

<template>
  <UDashboardPanel id="result">
    <template #header>
      <StudentNavbar :title="data?.title || t('res.title')">
        <template #right>
          <UButton
            :label="ex || mock ? t('player.back') : t('res.back')"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            :to="backUrl"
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
            class="relative overflow-hidden rounded-2xl bg-primary p-5 text-white sm:p-8"
            data-testid="score"
          >
            <div class="relative z-1 flex items-center gap-4 max-sm:flex-col max-sm:text-center sm:gap-6">
              <div
                class="relative size-22 shrink-0 rounded-full p-1.5 sm:size-32 sm:p-2"
                :style="{ background: `conic-gradient(white ${ex?.waiting ? 0 : percent * 3.6}deg, rgb(255 255 255 / .25) 0)` }"
              >
                <div class="flex size-full flex-col items-center justify-center rounded-full bg-primary">
                  <UIcon
                    v-if="ex?.waiting"
                    name="i-lucide-hourglass"
                    class="size-8 sm:mb-1 sm:size-9"
                  /><span
                    v-else
                    class="text-2xl font-extrabold tabular sm:text-4xl"
                  >{{ percent }}%</span>
                  <span class="text-xs opacity-80 max-sm:hidden">{{ t('res.score') }}</span>
                </div>
              </div>
              <div class="min-w-0 flex-1 space-y-1 sm:space-y-2 sm:pe-40">
                <p class="text-2xl font-extrabold sm:text-3xl">
                  {{ headline }}
                </p>
                <p
                  class="opacity-90"
                  :class="!ex?.waiting && 'max-sm:hidden'"
                >
                  {{ ex?.waiting ? t('task.waitingSub') : t('res.summary', { c: data.correct, n: data.total }) }}
                </p>
                <p
                  v-if="ex && !ex.waiting && !ex.passed"
                  class="font-semibold"
                >
                  {{ t('task.need', { n: ex.pass }) }}
                </p>
                <p
                  v-if="ex?.late"
                  class="opacity-90"
                >
                  {{ t('task.late') }}
                </p>
              </div>
              <img
                :src="percent >= 70 ? '/img/prep/mascot-grad.webp' : '/img/prep/mascot-pencil.webp'"
                alt=""
                class="absolute end-0 -bottom-6 hidden h-40 sm:block"
              >
            </div>
          </section>

          <div class="grid grid-cols-3 divide-x divide-default rounded-2xl border border-default bg-default py-4 text-center *:px-1">
            <div>
              <p class="truncate text-lg font-extrabold text-highlighted tabular sm:text-xl">
                {{ data.correct }} / {{ data.total }}
              </p>
              <p class="truncate text-sm text-muted">
                {{ t('res.correct') }}
              </p>
            </div>
            <div>
              <p class="truncate text-lg font-extrabold text-highlighted tabular sm:text-xl">
                {{ mins }} {{ t('res.min') }}
              </p>
              <p class="truncate text-sm text-muted">
                {{ t('res.time') }}
              </p>
            </div>
            <div ref="xpTile">
              <p class="truncate text-lg font-extrabold text-highlighted tabular sm:text-xl">
                +{{ data.xp }}
              </p>
              <p class="truncate text-sm text-muted">
                XP
              </p>
            </div>
          </div>

          <section
            v-if="ex?.feedback"
            class="rounded-2xl border border-primary/30 bg-violet-soft p-5"
            data-testid="feedback-all"
          >
            <h2 class="font-extrabold text-highlighted">
              {{ t('task.feedback') }}
            </h2>
            <p class="mt-1 whitespace-pre-line text-toned">
              {{ ex.feedback }}
            </p>
          </section>
          <p
            v-if="ex && !ex.answers"
            class="flex items-center gap-3 rounded-2xl border border-default bg-default p-5 font-semibold text-highlighted"
            data-testid="answers-hidden"
          >
            <UIcon
              name="i-lucide-eye-off"
              class="size-6 shrink-0 text-muted"
            />{{ ex.opensAt ? t('task.hiddenDue', { at: whenText(ex.opensAt, locale) }) : t('task.hiddenNever') }}
          </p>
          <ExerciseMaterial
            v-if="ex?.material"
            :material="ex.material"
            class="rounded-3xl border border-default bg-default p-6 sm:p-10"
          />

          <AdSlot placement="results" />

          <!-- Every question as it was on the paper. -->
          <section class="rounded-2xl border border-default bg-default px-4 pb-1 sm:px-8">
            <div class="flex flex-wrap items-center gap-2 pt-5 pb-3">
              <h2 class="me-auto text-xl font-extrabold text-highlighted max-sm:w-full">
                {{ t('res.review') }}
              </h2>
              <div
                v-if="chips.length > 1"
                class="flex gap-1 rounded-xl bg-elevated p-1 max-sm:w-full"
              >
                <button
                  v-for="c in chips"
                  :key="c.value"
                  type="button"
                  class="h-10 grow rounded-lg px-1 text-[0.8rem] font-bold whitespace-nowrap sm:px-4 sm:text-sm"
                  :class="filter === c.value ? 'bg-default text-primary shadow-xs' : 'text-muted hover:text-highlighted'"
                  :aria-pressed="filter === c.value"
                  :data-testid="`filter-${c.value}`"
                  @click="filter = c.value"
                >
                  {{ c.label }} {{ c.n }}
                </button>
              </div>
            </div>
            <div data-testid="review">
              <template
                v-for="i in shown"
                :key="i.n"
              >
                <article
                  :id="`r-${i.n}`"
                  class="scroll-mt-24 border-t border-default"
                >
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      class="flex min-h-15 min-w-0 flex-1 items-center gap-3 py-2 text-start"
                      :aria-expanded="!!opened[i.n]"
                      :aria-label="`${t('ex.question', { n: i.n })}. ${t(i.waiting ? 'task.checking' : i.correct ? 'res.correct' : i.blank ? 'res.blank' : i.share > 0 ? 'prac.partly' : 'res.wrong')}`"
                      :data-testid="`open-${i.n}`"
                      @click="opened[i.n] = !opened[i.n]"
                    >
                      <span
                        class="flex size-7 shrink-0 items-center justify-center rounded-full text-white"
                        :class="i.waiting ? 'bg-primary' : i.correct ? 'bg-success' : i.blank ? 'bg-accented text-muted!' : i.share > 0 ? 'bg-warning' : 'bg-error'"
                      >
                        <UIcon
                          :name="i.waiting ? 'i-lucide-hourglass' : i.correct ? 'i-lucide-check' : i.blank ? 'i-lucide-minus' : i.share > 0 ? 'i-lucide-check-check' : 'i-lucide-x'"
                          class="size-4"
                        />
                      </span>
                      <span class="min-w-0 flex-1">
                        <span class="block font-bold text-highlighted">{{ t('ex.question', { n: i.n }) }}</span>
                        <span
                          v-if="!opened[i.n]"
                          class="block truncate text-sm text-muted"
                        >{{ about(i) || gist(i.question.stem) }}</span>
                      </span>
                      <UIcon
                        :name="opened[i.n] ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
                        class="size-5 shrink-0 text-muted"
                      />
                    </button>
                    <ReportQuestion
                      v-if="ex && opened[i.n]"
                      :question-id="i.question.id"
                      class="-me-2"
                    />
                  </div>
                  <div
                    v-if="opened[i.n]"
                    class="pt-1 pb-6"
                  >
                    <p
                      v-if="about(i)"
                      class="mb-2 text-sm font-semibold text-muted"
                      data-testid="points"
                    >
                      {{ about(i) }}
                    </p>
                    <QuestionView
                      :question="i.question"
                      bare
                      :model-value="i.givenRaw"
                      disabled
                      with-passage
                      :reveal="i.waiting || (ex && !ex.answers) ? null : { key: i.key, correct: i.correct }"
                    />
                    <div
                      v-if="i.feedback"
                      class="mt-4 rounded-2xl bg-violet-soft px-5 py-3"
                    >
                      <p class="font-bold text-highlighted">
                        {{ t('task.comment') }}
                      </p>
                      <p class="whitespace-pre-line text-toned">
                        {{ i.feedback }}
                      </p>
                    </div>
                    <p
                      v-if="!i.key && i.answer && i.question.type !== 'essay'"
                      class="mt-3 text-sm"
                    >
                      <span class="text-muted">{{ t('res.yours') }}: </span>
                      <b :class="i.correct ? 'text-success' : 'text-error'">{{ i.blank ? t('res.noAnswer') : i.given }}</b>
                      <br>
                      <span class="text-muted">{{ t('res.right') }}: </span>
                      <MathText
                        :text="i.answer"
                        inline
                        class="font-bold text-success"
                      />
                    </p>
                    <div
                      v-if="!ex || i.solution || (ai.explain && i.answer && !i.correct)"
                      class="mt-4 rounded-2xl bg-elevated/60 px-5 py-3"
                    >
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
                          v-if="ai.explain && !i.correct && !data?.lesson && !mock"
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

        <!-- Sidebar: answer map, what next. -->
        <aside class="space-y-4 self-start lg:sticky lg:top-4">
          <div class="rounded-2xl border border-default bg-default p-5 max-lg:hidden">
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

          <template v-if="ex && data.lesson">
            <UButton
              v-if="!ex.passed && !ex.waiting && more"
              :label="t('task.retry')"
              size="xl"
              block
              :loading="!!busy"
              data-testid="again"
              @click="start({ mode: 'exercise', exerciseId: ex.id })"
            />
            <UButton
              v-else-if="detail?.next"
              :label="t('task.next')"
              :to="`/app/exercise/${detail.next}`"
              size="xl"
              block
              data-testid="next-exercise"
            />
            <UButton
              :label="t('les.backToLesson')"
              :to="`/app/lesson/${data.lesson.id}`"
              size="xl"
              block
              color="neutral"
              variant="outline"
              data-testid="back-to-lesson"
            />
          </template>
          <template v-else-if="mock">
            <UButton
              :label="t('mock.all')"
              to="/app/practice"
              size="xl"
              block
              data-testid="all-mocks"
            />
            <UButton
              :label="t('task.retry')"
              size="xl"
              block
              color="neutral"
              variant="outline"
              :loading="!!busy"
              data-testid="again"
              @click="start({ mode: 'mock', mockId: mock.id })"
            />
          </template>
          <UButton
            v-else
            :label="t('g.play.next')"
            to="/app"
            size="xl"
            block
            data-testid="results-next"
          />
        </aside>
      </div>
    </template>
  </UDashboardPanel>
</template>
