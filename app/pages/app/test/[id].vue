<script setup lang="ts">
/**
 * The test runner, laid out like the entrance-exam sites students know. On wide screens every
 * question sits in one scrolling column, with the reading text shown once per group, and a sticky sidebar shows the clock, a numbered progress grid and the finish
 * button. On phones it is one column: the clock in the bar, one question, and Continue at the bottom;
 * the numbers of all questions open from "4 / 11". Exercises
 * whose answers show at the end are done here too, beside their text or recording, often with no clock.
 * Mock tests run here as well, at their own address.
 */
definePageMeta({ layout: false, middleware: 'auth', alias: '/app/mocks/run/:id' })
const { t, locale } = useI18n()
const route = useRoute()
const id = Number(route.params.id)
const place = placeOf(route.path)
const showError = useApiError()
const toast = useToast()

const { data, error } = await useFetch<AttemptView>(`${place.api}/${id}`, { query: { lang: locale } })
if (error.value || data.value?.mode !== 'test') throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
if (data.value?.finished) await navigateTo(place.result(id), { replace: true })
useSeoMeta({ title: () => data.value?.title || t('g.map.test'), robots: 'noindex' })

/** Back to the exercise or the mock test, or to the path. */
const backTo = computed(() => (data.value?.exercise ? `/app/exercise/${data.value.exercise.id}` : data.value?.mock ? `/app/mocks/${data.value.mock.id}` : '/app'))
const material = computed(() => data.value?.exercise?.material ?? null)
/** A text stands in a column of its own where there is room. */
const beside = computed(() => !!material.value?.passage)
const view = ref<'text' | 'questions'>('text')
const finishText = computed(() => t(data.value?.exercise ? 'task.finish' : 'ex.finish'))
const questions = computed(() => data.value?.questions ?? [])
const total = computed(() => questions.value.length)
const givens = ref<Record<number, Given | null>>({})
const flags = ref<Record<number, boolean>>({})
for (const a of data.value?.answers ?? []) {
  givens.value[a.questionId] = a.given
  flags.value[a.questionId] = a.flagged
}
const index = ref(0)
const current = computed(() => questions.value[index.value])

function setGiven(q: PublicQuestion, v: Given | null) {
  givens.value[q.id] = v
  queueSave(q.id)
}
const answeredSet = computed(() => new Set(questions.value.flatMap((q, i) => (isBlank(givens.value[q.id]) ? [] : [i]))))
const flaggedSet = computed(() => new Set(questions.value.flatMap((q, i) => (flags.value[q.id] ? [i] : []))))
function toggleFlag(q: PublicQuestion) {
  flags.value[q.id] = !flags.value[q.id]
  queueSave(q.id)
}

/** The reading text is shown above the first question of each group that shares it. */
const passageStart = (i: number) => {
  const q = questions.value[i]
  return !!q?.passage && questions.value[i - 1]?.passage !== q.passage
}

// Saving: answers are sent shortly after they change, and before moving on.
const dirty = new Set<number>()
const saving = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
function queueSave(qid: number) {
  dirty.add(qid)
  if (timer) clearTimeout(timer)
  timer = setTimeout(flush, 800)
}
/** One after another, so finishing waits for the answers already on their way. */
let sending: Promise<unknown> = Promise.resolve()
function flush() {
  if (timer) { clearTimeout(timer); timer = null }
  return (sending = sending.then(send))
}
async function send() {
  const ids = [...dirty]
  dirty.clear()
  for (const qid of ids) {
    saving.value = true
    try {
      await $fetch(`${place.api}/${id}/answer`, { method: 'POST', body: { questionId: qid, given: givens.value[qid] ?? null, flagged: !!flags.value[qid] } })
    } catch (e) {
      const code = (e as { data?: { statusMessage?: string } }).data?.statusMessage
      if (code === 'time_up' || code === 'finished') return navigateTo(place.result(id), { replace: true })
      dirty.add(qid)
      showError(e)
    } finally {
      saving.value = false
    }
  }
}

// Wide screens scroll through every question; narrow ones page through them. The first guess
// comes from the browser's name, so phones do not flash the wide layout before the width check.
const ua = import.meta.server ? useRequestHeaders(['user-agent'])['user-agent'] ?? '' : navigator.userAgent
const wide = ref(!/Mobi|Android|iPhone|iPad/i.test(ua))
let mq: MediaQueryList | null = null
const onMq = () => { wide.value = !!mq?.matches }
function go(i: number) {
  if (i < 0 || i >= total.value) return
  mapOpen.value = false
  flush()
  index.value = i
  if (wide.value) {
    lockSpy = Date.now() + 900
    document.getElementById(`q-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
// The question nearest the top of the screen is the current one.
let spy: IntersectionObserver | null = null
let lockSpy = 0
function watchQuestions() {
  spy?.disconnect()
  if (!wide.value) return
  spy = new IntersectionObserver((entries) => {
    if (Date.now() < lockSpy) return
    const hit = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
    if (hit) index.value = Number((hit.target as HTMLElement).dataset.i)
  }, { rootMargin: '-30% 0px -60% 0px' })
  document.querySelectorAll<HTMLElement>('[data-q]').forEach(el => spy!.observe(el))
}
watch(wide, () => nextTick(watchQuestions))

// Timer: the server's clock decides; we only keep the offset.
const offset = data.value ? Date.parse(data.value.now) - Date.now() : 0
const deadline = data.value?.deadline ? Date.parse(data.value.deadline) : null
const given = deadline && data.value?.startedAt ? deadline - Date.parse(data.value.startedAt) : undefined
const now = ref(Date.now() + offset)
const left = computed(() => (deadline ? Math.max(0, deadline - now.value) : 0))
/** The clock turns red for the last five minutes, or the last fifth of something short; as in the app. */
const low = computed(() => left.value < Math.min(5 * 60_000, (given ?? Infinity) / 5))
let warned = false
let tick: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  mq = window.matchMedia('(min-width: 1024px)')
  onMq()
  mq.addEventListener('change', onMq)
  nextTick(watchQuestions)
  tick = setInterval(() => {
    now.value = Date.now() + offset
    if (!warned && deadline && left.value < 5 * 60_000 && left.value > 0) {
      warned = true
      toast.add({ title: t('run.fiveMin'), color: 'warning', icon: 'i-lucide-alarm-clock' })
    }
    if (deadline && left.value <= 0 && !finishing.value) finish()
  }, 1000)
  window.addEventListener('beforeunload', onUnload)
})
onBeforeUnmount(() => {
  if (tick) clearInterval(tick)
  mq?.removeEventListener('change', onMq)
  spy?.disconnect()
  window.removeEventListener('beforeunload', onUnload)
  flush()
})
function onUnload(e: BeforeUnloadEvent) {
  if (dirty.size) e.preventDefault()
}

const finishOpen = ref(false)
/** Every question by number, on phones. */
const mapOpen = ref(false)
const leaveOpen = ref(false)
async function leave() {
  await flush()
  await navigateTo(backTo.value)
}
const interstitial = useInterstitial()
const { note } = useSettled()
const finishing = ref(false)
async function finish() {
  finishing.value = true
  try {
    await flush()
    note(await $fetch<Finished>(`${place.api}/${id}/finish`, { method: 'POST' }))
    await refreshGame()
    // A full-screen ad may come between the test and its results (as the admin set it up).
    finishOpen.value = false
    await interstitial.maybeShow()
    await navigateTo(`${place.result(id)}?new=1`, { replace: true })
  } catch (e) {
    showError(e)
    finishing.value = false
  }
}
</script>

<template>
  <div
    class="min-h-dvh"
    :class="wide ? 'bg-muted pb-10' : 'bg-default pb-[calc(9rem+env(safe-area-inset-bottom))]'"
  >
    <!-- The bar: out, the test's name and, on phones, the clock with a line of how much is answered under it. -->
    <header class="sticky top-0 z-20 border-b border-default bg-default">
      <UContainer class="flex h-14 max-w-7xl items-center gap-3 lg:h-16">
        <div class="hidden lg:block">
          <AppLogo
            compact
            to=""
          />
        </div>
        <UButton
          icon="i-lucide-arrow-left"
          :label="t('ex.back')"
          color="neutral"
          variant="ghost"
          class="hidden lg:inline-flex"
          @click="leaveOpen = true"
        />
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="soft"
          class="size-10 justify-center rounded-full lg:hidden"
          :aria-label="t('ex.back')"
          data-testid="test-close"
          @click="leaveOpen = true"
        />
        <h1 class="min-w-0 flex-1 truncate text-lg font-bold text-highlighted lg:text-center">
          {{ data?.title }}
        </h1>
        <span
          v-if="deadline && !wide"
          class="flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 font-bold tabular"
          :class="low ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'"
          role="timer"
          :aria-label="`${t('ex.timeLeft')}: ${clock(left / 1000)}`"
          data-testid="timer"
        >
          <UIcon
            name="i-lucide-clock-3"
            class="size-4.5"
          />
          {{ clock(left / 1000) }}
        </span>
        <span class="hidden w-40 lg:block" />
      </UContainer>
      <div
        v-if="!wide"
        class="h-1 bg-elevated"
        role="progressbar"
        :aria-label="t('ex.progress')"
        :aria-valuenow="answeredSet.size"
        aria-valuemin="0"
        :aria-valuemax="total"
      >
        <div
          class="h-full bg-primary transition-[width]"
          :style="{ width: `${(answeredSet.size / Math.max(1, total)) * 100}%` }"
        />
      </div>
    </header>

    <!-- Wide screens: every question in one column, and the sidebar. -->
    <UContainer
      v-if="wide"
      class="grid gap-6 pt-6"
      :class="beside ? 'max-w-[92rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_16rem]' : 'max-w-7xl lg:grid-cols-[minmax(0,1fr)_22rem]'"
    >
      <ExerciseMaterial
        v-if="material && beside"
        :material="material"
        class="self-start overflow-y-auto rounded-3xl border border-default bg-default p-6 lg:sticky lg:top-22 lg:max-h-[calc(100dvh-7rem)]"
      />
      <main class="rounded-3xl border border-default bg-default px-6 py-2 sm:px-10">
        <ExerciseMaterial
          v-if="material && !beside"
          :material="material"
          :attempt="id"
          class="sticky top-16 z-10 -mx-6 border-b border-default bg-default px-6 py-5 sm:-mx-10 sm:px-10"
        />
        <template
          v-for="(q, i) in questions"
          :key="q.id"
        >
          <section
            :id="`q-${i}`"
            data-q
            :data-i="i"
            class="scroll-mt-24 border-b-2 border-dashed border-default py-8 last:border-b-0"
            :aria-label="t('ex.question', { n: i + 1 })"
          >
            <ExamPassageCard
              v-if="passageStart(i)"
              :title="q.passageTitle"
              :text="q.passage!"
              class="mb-6"
            />
            <div class="mb-4 flex items-center gap-2">
              <span class="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">?</span>
              <span
                class="text-lg font-bold"
                :class="i === index ? 'text-primary' : 'text-highlighted'"
              >{{ t('ex.question', { n: i + 1 }) }}</span>
              <div class="ms-auto flex items-center gap-1">
                <UButton
                  icon="i-lucide-flag"
                  size="sm"
                  :color="flags[q.id] ? 'warning' : 'neutral'"
                  :variant="flags[q.id] ? 'soft' : 'ghost'"
                  :aria-label="flags[q.id] ? t('ex.flagged') : t('ex.flag')"
                  :aria-pressed="!!flags[q.id]"
                  @click="toggleFlag(q)"
                />
                <UPopover :content="{ side: 'left' }">
                  <UButton
                    icon="i-lucide-info"
                    size="sm"
                    color="neutral"
                    variant="ghost"
                    :aria-label="t('ex.about')"
                  />
                  <template #content>
                    <div class="max-w-64 space-y-1 p-3 text-sm">
                      <p class="text-muted">
                        {{ t(`qv.kind.${q.type}`) }}
                      </p>
                    </div>
                  </template>
                </UPopover>
              </div>
            </div>
            <QuestionView
              :model-value="givens[q.id] ?? null"
              :question="q"
              @update:model-value="v => setGiven(q, v)"
            />
          </section>
        </template>
      </main>

      <aside class="space-y-4 self-start lg:sticky lg:top-22">
        <ExamTimeCard
          v-if="deadline"
          :ms="left"
          :of="given"
        />
        <ExamProgressGrid
          :total="total"
          :answered="answeredSet"
          :flagged="flaggedSet"
          :current="index"
          @go="go"
        />
        <UButton
          :label="finishText"
          size="xl"
          block
          class="game"
          data-testid="finish"
          @click="finishOpen = true"
        />
        <p class="h-4 text-center text-xs text-muted">
          {{ saving ? t('run.saving') : '' }}
        </p>
      </aside>
    </UContainer>

    <!-- Phones: one question at a time, in one column. -->
    <UContainer
      v-else
      class="max-w-xl px-5 pt-1"
    >
      <div class="flex min-h-12 items-center justify-between">
        <button
          type="button"
          class="flex min-h-11 items-center gap-1.5 pe-3 text-lg font-extrabold text-highlighted tabular"
          :aria-label="`${t('ex.question', { n: index + 1 })}. ${t('run.navigator')}: ${t('ex.answeredOf', { n: answeredSet.size, total })}`"
          data-testid="map-open"
          @click="mapOpen = true"
        >
          {{ index + 1 }} / {{ total }}
          <UIcon
            name="i-lucide-chevron-down"
            class="size-5 text-muted"
          />
        </button>
        <UButton
          v-if="current"
          icon="i-lucide-flag"
          size="lg"
          :color="flags[current.id] ? 'warning' : 'neutral'"
          :variant="flags[current.id] ? 'soft' : 'ghost'"
          class="-me-2 size-11 justify-center rounded-full"
          :aria-label="t('ex.flag')"
          :aria-pressed="!!flags[current.id]"
          data-testid="flag"
          @click="toggleFlag(current)"
        />
      </div>
      <ExerciseFrame
        v-model:view="view"
        :material="material"
        :attempt="id"
        narrow
      >
        <QuestionView
          v-if="current"
          :key="current.id"
          :model-value="givens[current.id] ?? null"
          :question="current"
          with-passage
          class="pt-1"
          @update:model-value="v => setGiven(current!, v)"
        />
      </ExerciseFrame>
    </UContainer>

    <nav
      v-if="!wide"
      class="fixed inset-x-0 bottom-0 z-20 border-t border-default bg-default px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div class="mx-auto flex max-w-xl flex-col gap-1">
        <UButton
          v-if="index < total - 1"
          :label="t('ex.next')"
          size="xl"
          block
          class="game"
          data-testid="run-next"
          @click="go(index + 1)"
        />
        <UButton
          v-else
          :label="finishText"
          size="xl"
          block
          class="game"
          data-testid="finish"
          @click="finishOpen = true"
        />
        <UButton
          v-if="index > 0"
          :label="t('run.prev')"
          color="neutral"
          variant="ghost"
          size="lg"
          block
          data-testid="run-prev"
          @click="go(index - 1)"
        />
      </div>
    </nav>

    <BottomSheet
      v-model:open="mapOpen"
      :title="t('run.navigator')"
    >
      <ExamProgressGrid
        :total="total"
        :answered="answeredSet"
        :flagged="flaggedSet"
        :current="index"
        bare
        @go="go"
      />
      <UButton
        :label="finishText"
        color="neutral"
        variant="outline"
        size="xl"
        block
        data-testid="map-finish"
        @click="mapOpen = false; finishOpen = true"
      />
    </BottomSheet>
    <BottomSheet
      v-model:open="leaveOpen"
      :title="t('run.leaveTitle')"
    >
      <p class="text-toned">
        {{ t(deadline ? 'run.leaveClock' : 'prac.exitDesc') }}
      </p>
      <UButton
        :label="t('prac.stay')"
        size="xl"
        block
        @click="leaveOpen = false"
      />
      <UButton
        :label="t('prac.leave')"
        color="neutral"
        variant="ghost"
        size="xl"
        block
        data-testid="leave-yes"
        @click="leave"
      />
    </BottomSheet>

    <ExamFinishModal
      v-model:open="finishOpen"
      :answered="answeredSet.size"
      :total="total"
      :loading="finishing"
      :exercise="!!data?.exercise"
      @confirm="finish"
    />
  </div>
</template>
