<script setup lang="ts">
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const id = Number(route.params.id)
const showError = useApiError()
const sfx = useSfx()
useHead({ bodyAttrs: { class: 'game' } })
useSeoMeta({ title: () => t('prac.title'), robots: 'noindex' })

const { data, error } = await useFetch<AttemptView>(`/api/attempts/${id}`, { query: { lang: locale } })
if (error.value || data.value?.mode === 'mock') throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })

const questions = computed(() => data.value?.questions ?? [])
const results = ref<Record<number, Marked>>({})
for (const a of data.value?.answers ?? []) {
  if (a.correct !== undefined) results.value[a.questionId] = { correct: a.correct, share: a.share ?? 0, parts: a.parts, xp: 0, answer: a.answer ?? '', solution: a.solution ?? '', key: a.key ?? null }
}
const givens = ref<Record<number, Given | null>>(Object.fromEntries((data.value?.answers ?? []).map(a => [a.questionId, a.given])))
const firstOpen = questions.value.findIndex(q => !results.value[q.id])
const index = ref(firstOpen === -1 ? questions.value.length - 1 : firstOpen)
const current = computed(() => questions.value[index.value])
const result = computed(() => (current.value ? results.value[current.value.id] : undefined))
const answer = computed({
  get: () => (current.value ? givens.value[current.value.id] ?? null : null),
  set: (v) => { if (current.value) givens.value[current.value.id] = v }
})
const done = computed(() => Object.keys(results.value).length)
const tutorOpen = ref(false)
const xp = computed(() => Object.values(results.value).reduce((n, r) => n + r.xp, 0))
const fx = useRewardFx()
/** The XP counter waits for sparks still in the air. */
const xpShown = computed(() => Math.max(0, xp.value - fx.inflight.xp))
const xpBump = ref(false)
function onXpLand() {
  xpBump.value = true
  setTimeout(() => { xpBump.value = false }, 160)
}
const combo = ref(0)
const checkBtn = ref<{ $el?: HTMLElement } | null>(null)

let shownAt = Date.now()
watch(index, () => { shownAt = Date.now() })
const checking = ref(false)
async function check() {
  if (!current.value || isBlank(answer.value) || checking.value) return
  checking.value = true
  try {
    const r = await $fetch<Marked>(`/api/attempts/${id}/answer`, {
      method: 'POST',
      body: { questionId: current.value.id, given: answer.value, timeMs: Math.min(Date.now() - shownAt, 3_600_000), lang: locale.value }
    })
    const from = checkBtn.value?.$el?.getBoundingClientRect()
    const at = from ? { x: from.left + from.width / 2, y: from.top } : null
    if (r.xp > 0) fx.reserve('xp', r.xp)
    results.value[current.value.id] = r
    sfx.play(r.correct ? 'right' : 'wrong')
    combo.value = r.correct ? combo.value + 1 : 0
    if (r.xp > 0) nextTick(() => fx.flyXp(at, r.xp, { reserved: true }))
    if (combo.value >= 3 && at) {
      sfx.play('combo')
      fx.float({ x: at.x, y: at.y - 110 }, t('prac.combo', { n: combo.value }), '#ff7a1a', 30)
    }
  } catch (e) {
    showError(e)
  } finally {
    checking.value = false
  }
}

const summary = ref<{ correct: number, total: number, xp: number } | null>(data.value?.finished ? { correct: Object.values(results.value).filter(r => r.correct).length, total: questions.value.length, xp: 0 } : null)
const finishing = ref(false)
async function next() {
  if (index.value < questions.value.length - 1) { index.value++; return }
  finishing.value = true
  try {
    const r = await $fetch<{ correct: number, total: number, xp: number }>(`/api/attempts/${id}/finish`, { method: 'POST' })
    summary.value = r
    sfx.play('finish')
    if (r.total && r.correct / r.total >= 0.8) fx.confetti()
    refreshGame()
  } catch (e) {
    showError(e)
  } finally {
    finishing.value = false
  }
}
function onEnter() {
  if (summary.value) return
  if (result.value) next()
  else check()
}
const exitOpen = ref(false)
function exit() {
  if (done.value && !summary.value) exitOpen.value = true
  else navigateTo(back.value)
}
/** Where leaving goes: a topic's problems back to the course's topics, else home. */
const back = computed(() => {
  const d = data.value
  if (!d?.lessonId) return '/app'
  return d.lesson ? `/app/lessons/${d.lesson.course.slug}` : `/app/lesson/${d.lessonId}`
})
const topicName = computed(() => (current.value ? data.value?.topics[current.value.topicId] : undefined))
const playTitle = computed(() => {
  const d = data.value
  if (d?.title) return d.title
  if (d?.mode === 'daily') return t('player.daily')
  if (d?.mode === 'mistakes') return t('player.mistakes')
  return topicName.value || t('player.topic')
})
const crumbs = computed(() => {
  const d = data.value
  if (d?.mode === 'lesson' && d.lesson) return [{ label: d.lesson.course.title, to: `/app/lessons/${d.lesson.course.slug}` }, { label: d.lesson.title, to: `/app/lesson/${d.lessonId}` }, { label: t('player.exercise') }]
  if (d?.mode === 'daily') return [{ label: t('player.home'), to: '/app' }, { label: t('player.daily') }]
  if (d?.mode === 'mistakes') return [{ label: t('app.mistakes'), to: '/app/mistakes' }, { label: t('player.mistakes') }]
  return [{ label: t('app.topics'), to: '/app/topics' }, ...(topicName.value ? [{ label: topicName.value }] : [])]
})
// A video for this type of problem, before answering as on Ziyoly (the check result may add one).
const video = computed(() => (current.value ? data.value?.videos?.[current.value.id] ?? result.value?.video ?? null : null))
const videoOpen = ref(false)
watch(() => current.value?.id, () => { videoOpen.value = false })
// The time spent so far, as on Ziyoly; it stops at the summary.
const startedAt = Date.now()
const tick = ref(startedAt)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { timer = setInterval(() => { if (!summary.value) tick.value = Date.now() }, 1000) })
onBeforeUnmount(() => clearInterval(timer))
const elapsed = computed(() => clock(Math.floor((tick.value - startedAt) / 1000)))
const share = computed(() => (summary.value?.total ? summary.value.correct / summary.value.total : 0))
</script>

<template>
  <PlayerShell
    :title="playTitle"
    :crumbs="crumbs"
    :progress="{ value: summary ? questions.length : done, max: questions.length || 1, label: t('prac.of', { n: done, total: questions.length }) }"
    @back="exit"
    @keydown.enter.exact.prevent="onEnter"
  >
    <template #chips>
      <span
        class="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-sm font-bold text-highlighted tabular transition-transform duration-150"
        :class="xpBump ? 'scale-115' : ''"
        data-xp-target
        @fx:land="onXpLand"
      >
        <UIcon
          name="i-lucide-zap"
          class="size-4 text-warning"
        />
        {{ xpShown }} <span class="font-medium text-muted">XP</span>
      </span>
      <span
        class="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-sm font-bold text-success tabular max-sm:hidden"
        :aria-label="t('player.time')"
      >
        <UIcon
          name="i-lucide-clock"
          class="size-4 text-muted"
        />
        {{ elapsed }}
      </span>
    </template>

    <UContainer
      v-if="summary"
      class="flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-6 py-10 text-center"
      data-testid="summary"
    >
      <img
        :src="share >= 0.6 ? '/img/mascot-cheer.webp' : '/img/mascot-think.webp'"
        alt=""
        class="size-36"
      >
      <h1 class="text-3xl font-bold text-highlighted">
        {{ share >= 0.8 ? t('prac.great') : share >= 0.5 ? t('prac.good') : t('prac.keepGoing') }}
      </h1>
      <UPageGrid class="w-full grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-2">
        <UPageCard
          icon="i-lucide-target"
          :description="t('prac.score')"
          variant="subtle"
        >
          <template #title>
            <span class="text-2xl font-bold tabular">{{ summary.correct }} / {{ summary.total }}</span>
          </template>
        </UPageCard>
        <UPageCard
          icon="i-lucide-zap"
          :description="t('prac.earned')"
          variant="subtle"
        >
          <template #title>
            <span class="text-2xl font-bold tabular">+{{ summary.xp }} XP</span>
          </template>
        </UPageCard>
      </UPageGrid>
      <div class="flex w-full flex-col gap-2 sm:flex-row">
        <UButton
          v-if="data?.lessonId"
          :label="t('course.backToTopics')"
          :to="back"
          size="xl"
          block
          class="flex-1"
          data-testid="back-to-lesson"
        />
        <UButton
          :label="t('prac.home')"
          to="/app"
          size="xl"
          block
          class="flex-1"
          :color="data?.lessonId ? 'neutral' : 'primary'"
          :variant="data?.lessonId ? 'outline' : 'solid'"
        />
        <UButton
          v-if="!data?.lessonId"
          :label="t('app.topics')"
          to="/app/topics"
          size="xl"
          color="neutral"
          variant="outline"
          block
          class="flex-1"
        />
      </div>
      <AdSlot
        placement="practice_end"
        class="w-full"
      />
    </UContainer>

    <template v-else-if="current">
      <div :class="result ? 'pb-80' : 'pb-10'">
        <!-- The question card, as on Ziyoly: "Savol N", the teacher's video and a report button. -->
        <section
          class="space-y-5 rounded-2xl border border-default bg-default p-4 sm:p-7"
          data-testid="question-card"
        >
          <div class="flex flex-wrap items-center gap-2 sm:gap-3">
            <h2 class="me-1 text-2xl font-semibold tracking-tight text-highlighted sm:text-[1.65rem]">
              {{ t('player.question', { n: index + 1 }) }}
            </h2>
            <UButton
              v-if="video"
              :label="t('player.watchVideo')"
              icon="i-lucide-circle-play"
              color="success"
              variant="outline"
              class="rounded-xl"
              data-testid="question-video"
              @click="videoOpen = true"
            />
            <ReportQuestion
              v-if="!result"
              :question-id="current.id"
              label
              class="ms-auto"
            />
          </div>
          <QuestionView
            :key="current.id"
            v-model="answer"
            :question="current"
            :disabled="!!result"
            :reveal="result ? { key: result.key, parts: result.parts, correct: result.correct } : null"
          />
          <div
            v-if="!result"
            class="flex justify-center pt-2"
          >
            <UButton
              ref="checkBtn"
              :label="t('player.submit')"
              size="xl"
              color="success"
              class="w-full justify-center sm:w-auto sm:min-w-48"
              :disabled="isBlank(answer)"
              :loading="checking"
              data-testid="check"
              @click="check"
            />
          </div>
        </section>
      </div>
      <QuestionVideoModal
        v-if="video"
        v-model:open="videoOpen"
        :video="video"
        :title="t('player.watchVideo')"
      />

      <!-- After checking: the Duolingo-style feedback banner over the bottom of the screen. -->
      <div
        v-if="result"
        class="fixed inset-x-0 bottom-0 z-30"
      >
        <FeedbackBanner
          :key="current.id"
          :result="result"
          :question="current"
          :given="answer"
          :last="index >= questions.length - 1"
          :loading="finishing"
          :hide-video="!!video"
          @next="next"
        />
      </div>
    </template>

    <TutorChat
      v-if="current"
      v-model:open="tutorOpen"
      :place="{ ctx: 'question', attemptId: id, questionId: current.id }"
      :answered="!!result"
      :fab="!result"
      :lift="!!result"
      shell
    />

    <UModal
      v-model:open="exitOpen"
      :title="t('prac.exitTitle')"
      :description="t('prac.exitDesc')"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            :label="t('prac.stay')"
            color="neutral"
            variant="ghost"
            @click="exitOpen = false"
          />
          <UButton
            :label="t('prac.leave')"
            color="error"
            :to="back"
          />
        </div>
      </template>
    </UModal>
  </PlayerShell>
</template>
