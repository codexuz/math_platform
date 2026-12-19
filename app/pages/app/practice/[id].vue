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
const tutor = useState<TutorStatus | null>('tutor-status', () => null)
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
/** Where leaving goes: back to the lesson for a lesson's exercise, else home. */
const back = computed(() => (data.value?.lessonId ? `/app/lesson/${data.value.lessonId}` : '/app'))
const share = computed(() => (summary.value?.total ? summary.value.correct / summary.value.total : 0))
</script>

<template>
  <div
    class="game flex min-h-dvh flex-col bg-default"
    @keydown.enter.exact.prevent="onEnter"
  >
    <UContainer class="flex h-16 w-full max-w-3xl items-center gap-3">
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        :aria-label="t('common.close')"
        @click="exit"
      />
      <div class="flex-1">
        <FxBar
          :value="summary ? questions.length : done"
          :max="questions.length || 1"
          :height="16"
          tone="success"
          :label="t('prac.of', { n: done, total: questions.length })"
          data-testid="progress"
        />
      </div>
      <span
        class="flex items-center gap-1 rounded-lg bg-warning/15 px-3 py-1 text-sm font-extrabold text-warning-600 tabular transition-transform duration-150 dark:text-warning-400"
        :class="xpBump ? 'scale-115' : ''"
        data-xp-target
        @fx:land="onXpLand"
      >
        <UIcon
          name="i-lucide-zap"
          class="size-4"
        />
        {{ xpShown }} XP
      </span>
    </UContainer>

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
          :label="t('les.backToLesson')"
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
      <UContainer
        class="w-full max-w-3xl flex-1 space-y-4 pt-4"
        :class="result ? 'pb-80' : 'pb-32'"
      >
        <div class="flex items-center gap-2">
          <UBadge
            :label="t('prac.of', { n: index + 1, total: questions.length })"
            color="neutral"
            variant="subtle"
          />
          <UButton
            v-if="tutor?.enabled"
            :label="t('tutor.cta')"
            icon="i-lucide-sparkles"
            color="primary"
            variant="soft"
            size="sm"
            class="ms-auto"
            data-testid="tutor-open"
            @click="tutorOpen = true"
          />
        </div>
        <QuestionView
          :key="current.id"
          v-model="answer"
          :question="current"
          :disabled="!!result"
          :reveal="result ? { key: result.key, parts: result.parts, correct: result.correct } : null"
        />
      </UContainer>

      <!-- The bottom bar: Check, then the Duolingo-style feedback banner in its place. -->
      <div class="fixed inset-x-0 bottom-0 z-30">
        <FeedbackBanner
          v-if="result"
          :key="current.id"
          :result="result"
          :question="current"
          :given="answer"
          :last="index >= questions.length - 1"
          :loading="finishing"
          @next="next"
        />
        <div
          v-else
          class="border-t-2 border-default bg-default"
        >
          <UContainer class="flex max-w-3xl justify-end py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <UButton
              ref="checkBtn"
              :label="t('prac.check')"
              size="xl"
              class="w-full justify-center uppercase tracking-wide sm:w-auto sm:min-w-48"
              :disabled="isBlank(answer)"
              :loading="checking"
              data-testid="check"
              @click="check"
            />
          </UContainer>
        </div>
      </div>
    </template>

    <TutorChat
      v-if="current"
      v-model:open="tutorOpen"
      :place="{ ctx: 'question', attemptId: id, questionId: current.id }"
      :answered="!!result"
      :fab="false"
      lift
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
  </div>
</template>
