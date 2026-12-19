<script setup lang="ts">
/**
 * The test runner, laid out like the entrance-exam sites students know. On wide screens every
 * question sits in one scrolling column, grouped by section, with the reading text shown once per
 * group, and a sticky sidebar shows the clock, a numbered progress grid, the counts and the finish
 * button. On phones it shows one question at a time with Back and Continue at the bottom.
 */
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const id = Number(route.params.id)
const showError = useApiError()
const toast = useToast()

const { data, error } = await useFetch<AttemptView>(`/api/attempts/${id}`, { query: { lang: locale } })
if (error.value || data.value?.mode !== 'mock') throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
if (data.value?.finished) await navigateTo(`/app/results/${id}`, { replace: true })
useSeoMeta({ title: () => data.value?.title || t('app.mocks'), robots: 'noindex' })

/** Where the back button goes: a topic's test back to its course's Testlar tab, a mock to the mocks. */
const backTo = computed(() => data.value?.lesson ? `/app/lessons/${data.value.lesson.course.slug}?tab=tests` : '/app/mocks')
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

// Sections ("Critical thinking 1–16 …"); a test with no template is one plain list.
const sections = computed(() => data.value?.sections?.length ? data.value.sections : [])
const sectionAt = (i: number) => sections.value.find(s => i + 1 >= s.from && i + 1 <= s.to)
const sectionStart = (i: number) => sections.value.find(s => s.from === i + 1)
const sectionItems = computed(() => sections.value.map(s => ({ label: `${s.label} (${s.from}–${s.to})`, value: s.from - 1 })))
const currentSection = computed({
  get: () => (sectionAt(index.value)?.from ?? 1) - 1,
  set: (v: number) => go(v)
})
/** The reading text is shown above the first question of each group that shares it. */
const passageStart = (i: number) => {
  const q = questions.value[i]
  return !!q?.passage && questions.value[i - 1]?.passage !== q.passage
}
const topicOf = (q: PublicQuestion) => (q.topicId ? data.value?.topics?.[q.topicId] : undefined)

// Saving: answers are sent shortly after they change, and before moving on.
const dirty = new Set<number>()
const saving = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
function queueSave(qid: number) {
  dirty.add(qid)
  if (timer) clearTimeout(timer)
  timer = setTimeout(flush, 800)
}
async function flush() {
  if (timer) { clearTimeout(timer); timer = null }
  const ids = [...dirty]
  dirty.clear()
  for (const qid of ids) {
    saving.value = true
    try {
      await $fetch(`/api/attempts/${id}/answer`, { method: 'POST', body: { questionId: qid, given: givens.value[qid] ?? null, flagged: !!flags.value[qid] } })
    } catch (e) {
      const code = (e as { data?: { statusMessage?: string } }).data?.statusMessage
      if (code === 'time_up' || code === 'finished') return navigateTo(`/app/results/${id}`, { replace: true })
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
const now = ref(Date.now() + offset)
const left = computed(() => (deadline ? Math.max(0, deadline - now.value) : 0))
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
const interstitial = useInterstitial()
const finishing = ref(false)
async function finish() {
  finishing.value = true
  try {
    await flush()
    await $fetch(`/api/attempts/${id}/finish`, { method: 'POST' })
    await refreshGame()
    // A full-screen ad may come between the test and its results (as the admin set it up).
    finishOpen.value = false
    await interstitial.maybeShow()
    await navigateTo(`/app/results/${id}?rate=1`, { replace: true })
  } catch (e) {
    showError(e)
    finishing.value = false
  }
}
</script>

<template>
  <div class="min-h-dvh bg-muted pb-24 lg:pb-10">
    <!-- Top bar: back, the test's name, and the section picker. -->
    <header class="sticky top-0 z-20 border-b border-default bg-default/95 backdrop-blur">
      <UContainer class="flex h-16 max-w-7xl items-center gap-3">
        <div class="hidden lg:block">
          <AppLogo
            compact
            to=""
          />
        </div>
        <UButton
          :to="backTo"
          icon="i-lucide-arrow-left"
          :label="t('ex.back')"
          color="neutral"
          variant="ghost"
          class="hidden lg:inline-flex"
        />
        <UButton
          :to="backTo"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          class="lg:hidden"
          :aria-label="t('ex.back')"
        />
        <h1 class="min-w-0 flex-1 truncate text-center text-base font-bold text-highlighted lg:text-lg">
          {{ data?.title }}
        </h1>
        <USelect
          v-if="sectionItems.length > 1"
          v-model="currentSection"
          :items="sectionItems"
          class="hidden w-64 lg:flex"
          :aria-label="t('ex.section')"
        />
        <span
          v-else
          class="hidden w-40 lg:block"
        />
      </UContainer>
    </header>

    <!-- Wide screens: every question in one column, and the sidebar. -->
    <UContainer
      v-if="wide"
      class="grid max-w-7xl gap-6 pt-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <main class="rounded-3xl border border-default bg-default px-6 py-2 sm:px-10">
        <template
          v-for="(q, i) in questions"
          :key="q.id"
        >
          <div
            v-if="sectionStart(i) && sections.length > 1"
            class="flex items-center gap-3 pt-8 pb-2"
          >
            <h2 class="text-xl font-extrabold text-highlighted">
              {{ sectionStart(i)!.label }}
            </h2>
            <UBadge
              :label="t('ex.nQuestions', { n: sectionStart(i)!.count })"
              color="primary"
              variant="soft"
            />
          </div>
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
                      <p
                        v-if="sectionAt(i)"
                        class="font-semibold text-highlighted"
                      >
                        {{ sectionAt(i)!.label }}
                      </p>
                      <p
                        v-if="topicOf(q)"
                        class="text-muted"
                      >
                        {{ t('ex.topic') }}: {{ topicOf(q) }}
                      </p>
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
        <ExamTimeCard :ms="left" />
        <ExamProgressGrid
          :total="total"
          :answered="answeredSet"
          :flagged="flaggedSet"
          :current="index"
          @go="go"
        />
        <ExamCounters
          :answered="answeredSet.size"
          :blank="total - answeredSet.size"
        />
        <UButton
          :label="t('ex.finish')"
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

    <!-- Phones: one question at a time. -->
    <UContainer
      v-else
      class="space-y-4 pt-4"
    >
      <ExamTimeCard :ms="left" />
      <ExamProgressGrid
        :total="total"
        :answered="answeredSet"
        :flagged="flaggedSet"
        :current="index"
        foldable
        @go="go"
      />
      <div
        v-if="current"
        class="rounded-3xl border border-default bg-default p-5"
      >
        <div class="mb-4 flex items-center gap-2">
          <span class="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">?</span>
          <span class="text-lg font-bold text-highlighted">{{ t('ex.question', { n: index + 1 }) }}</span>
          <USelect
            v-if="sectionItems.length > 1"
            v-model="currentSection"
            :items="sectionItems"
            size="sm"
            class="ms-auto max-w-44"
            :aria-label="t('ex.section')"
          />
          <UButton
            icon="i-lucide-flag"
            size="sm"
            :color="flags[current.id] ? 'warning' : 'neutral'"
            :variant="flags[current.id] ? 'soft' : 'ghost'"
            :class="sectionItems.length > 1 ? '' : 'ms-auto'"
            :aria-label="flags[current.id] ? t('ex.flagged') : t('ex.flag')"
            :aria-pressed="!!flags[current.id]"
            @click="toggleFlag(current)"
          />
        </div>
        <QuestionView
          :key="current.id"
          :model-value="givens[current.id] ?? null"
          :question="current"
          with-passage
          @update:model-value="v => setGiven(current!, v)"
        />
      </div>
      <ExamCounters
        :answered="answeredSet.size"
        :blank="total - answeredSet.size"
      />
    </UContainer>

    <nav
      v-if="!wide"
      class="fixed inset-x-0 bottom-0 z-20 border-t border-default bg-default/95 p-3 backdrop-blur"
    >
      <div class="mx-auto grid max-w-xl grid-cols-2 gap-3">
        <UButton
          :label="t('ex.prev')"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="outline"
          size="xl"
          block
          :disabled="index === 0"
          @click="go(index - 1)"
        />
        <UButton
          v-if="index < total - 1"
          :label="t('ex.next')"
          trailing-icon="i-lucide-arrow-right"
          size="xl"
          block
          class="game"
          data-testid="run-next"
          @click="go(index + 1)"
        />
        <UButton
          v-else
          :label="t('ex.finish')"
          size="xl"
          block
          class="game"
          data-testid="finish"
          @click="finishOpen = true"
        />
      </div>
    </nav>

    <ExamFinishModal
      v-model:open="finishOpen"
      :answered="answeredSet.size"
      :total="total"
      :loading="finishing"
      @confirm="finish"
    />
  </div>
</template>
