<script setup lang="ts">
/**
 * A lesson, review or test played as learners meet it, for the phone on its page in the builder:
 * lecture, then games, then questions, then the result. Hidden lessons work too, and nothing is
 * saved or counted. The page around it says which part to open and in which language.
 */
import { shownFace, solution } from '#shared/look'

definePageMeta({ layout: false, middleware: 'admin' })
useSeoMeta({ title: 'Preview · Admin', robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const id = Number(useRoute().params.id)
const { t, locale, loadLocaleMessages } = useI18n()
const { speak, hush } = useSpeech()
const { data, error, refresh } = await useFetch<LessonData>(`/api/admin/lessons/${id}`, { key: `preview-${id}`, query: { lang: locale } })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
const kind = computed(() => data.value!.lesson.kind)
const title = computed(() => pickLang(data.value!.lesson.title, locale.value))
const questions = computed(() => {
  const l = data.value!.lesson
  return (kind.value === 'test' ? l.testQuestionIds : l.questionIds).flatMap(q => data.value!.questions[q] ?? [])
})
const games = computed(() => (kind.value === 'review' ? data.value!.mates.some(m => m.kind === 'lesson' && m.activities) : data.value!.activities.length > 0))

type Stage = 'lecture' | 'games' | 'questions' | 'end'
const stages = computed((): Stage[] => [...(data.value!.shown.length ? ['lecture' as const] : []), ...(games.value ? ['games' as const] : []), ...(questions.value.length ? ['questions' as const] : []), 'end'])
const stage = ref<Stage>(stages.value[0]!)
const at = ref(0)
const score = reactive({ right: 0, total: 0 })
const scroller = useTemplateRef<HTMLElement>('scroller')

// ---------- Games ----------
const rounds = ref<Round[]>([])
const loading = ref(false)
async function deal() {
  loading.value = true
  rounds.value = (await $fetch<{ rounds: Round[] }>(`/api/admin/lessons/${id}/rounds`, { method: 'POST', body: { activities: data.value!.activities, lang: locale.value } }).catch(() => ({ rounds: [] }))).rounds
  loading.value = false
}
const round = computed(() => (stage.value === 'games' ? rounds.value[at.value] ?? null : null))
const face = computed(() => (round.value ? shownFace(round.value) : null))
const played = ref<{ right: boolean } | null>(null)
watch(round, (r) => { if (r && r.game !== 'meet' && r.game !== 'build') speak(r.say) })
function onMove(m: Move) {
  const r = round.value
  if (!r || played.value) return
  if (r.game === 'meet') return next()
  played.value = { right: isRight(r, m) }
  score.total++
  if (played.value.right) score.right++
}

// ---------- Questions ----------
const question = computed(() => (stage.value === 'questions' ? questions.value[at.value] ?? null : null))
const shown = computed(() => (question.value ? toPublic(question.value, locale.value) : null))
const given = ref<Given | null>(null)
const marked = ref<ReturnType<typeof markAnswer> | null>(null)
function check() {
  if (!question.value) return
  const m = markAnswer(question.value.answer, given.value)
  score.total++
  if (m.correct) score.right++
  // A test shows no answers until its end.
  if (kind.value === 'test') return next()
  marked.value = m
}

// ---------- Going through ----------
async function enter(s: Stage, n = 0) {
  hush()
  stage.value = s
  at.value = n
  played.value = null
  marked.value = null
  given.value = null
  if (s === 'games') await deal()
  await nextTick()
  scroller.value?.scrollTo({ top: 0 })
}
function next() {
  const count = stage.value === 'games' ? rounds.value.length : stage.value === 'questions' ? questions.value.length : 0
  if (at.value + 1 < count) {
    played.value = null
    marked.value = null
    given.value = null
    at.value++
    scroller.value?.scrollTo({ top: 0 })
  } else {
    enter(stages.value[stages.value.indexOf(stage.value) + 1] ?? 'end')
  }
}
function restart() {
  Object.assign(score, { right: 0, total: 0 })
  return enter(stages.value[0]!)
}
/** "block-12", "games", "question-34", or null for the start. */
async function openPart(part: string | null) {
  Object.assign(score, { right: 0, total: 0 })
  if (part === 'games' && games.value) return enter('games')
  const q = part?.startsWith('question-') ? questions.value.findIndex(x => x.id === Number(part.slice(9))) : -1
  if (q >= 0) return enter('questions', q)
  if (part?.startsWith('block-') && stages.value.includes('lecture')) {
    await enter('lecture')
    return document.getElementById(part)?.scrollIntoView({ block: 'start' })
  }
  return restart()
}
/** Only this preview changes language; the admin's own choice (a cookie) stays. */
async function setLang(l: Lang3) {
  await loadLocaleMessages(l)
  locale.value = l
  await refresh()
  if (stage.value === 'games') await enter('games')
}
function onMessage(e: MessageEvent) {
  if (e.origin !== location.origin || !e.data?.preview) return
  if ('lang' in e.data) setLang(e.data.lang)
  if ('part' in e.data) openPart(e.data.part)
}
onMounted(() => {
  window.addEventListener('message', onMessage)
  if (stage.value === 'games') deal()
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  hush()
})

const progress = computed(() => {
  if (stage.value === 'end') return 100
  const size = (s: Stage) => (s === 'lecture' ? 1 : s === 'games' ? rounds.value.length || 7 : s === 'questions' ? questions.value.length : 0)
  const all = stages.value.reduce((n, s) => n + size(s), 0)
  const before = stages.value.slice(0, stages.value.indexOf(stage.value)).reduce((n, s) => n + size(s), 0)
  return all ? Math.round((before + at.value) / all * 100) : 0
})
const after = computed(() => {
  const n = stages.value[stages.value.indexOf('lecture') + 1]
  return t(`les.after.${n === 'games' ? 'games' : n === 'questions' ? 'problems' : 'done'}`)
})
const verdict = computed(() => {
  if (played.value) return { right: played.value.right, answer: played.value.right || !round.value ? null : solution(round.value), solution: null }
  if (marked.value && question.value) return { right: marked.value.correct, answer: marked.value.correct ? null : describeAnswer(question.value.answer, question.value.type, pickLang(question.value.content, locale.value)), solution: pickLang(question.value.content, locale.value).solution || null }
  return null
})
</script>

<template>
  <div class="game flex h-dvh flex-col bg-default">
    <header class="flex items-center gap-3 px-4 pt-4 pb-3">
      <div
        class="h-3 flex-1 overflow-hidden rounded-full bg-elevated"
        role="progressbar"
        :aria-valuenow="progress"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
          :style="{ width: `${Math.max(4, progress)}%` }"
        />
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="ghost"
        size="sm"
        aria-label="Start again"
        @click="restart"
      />
    </header>

    <main
      ref="scroller"
      class="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-5"
    >
      <div
        v-if="stage === 'lecture'"
        class="space-y-4"
        data-testid="preview-lecture"
      >
        <h1 class="text-2xl font-bold text-highlighted">
          {{ title }}
        </h1>
        <LessonBlockCard
          v-for="(b, i) in data!.shown"
          :key="b.id"
          :block="b"
          :step="i + 1"
        />
      </div>

      <div
        v-else-if="round"
        :key="`g${at}`"
        class="flex flex-1 flex-col gap-4"
        data-testid="preview-round"
      >
        <div class="flex items-center gap-3">
          <p class="flex-1 text-xl font-extrabold text-highlighted">
            {{ t(`g.ask.${round.ask}`, round.vars ?? {}) }}
          </p>
          <UButton
            v-if="round.say?.url && round.game !== 'meet'"
            icon="i-lucide-volume-2"
            variant="soft"
            aria-label="Listen"
            @click="speak(round.say)"
          />
        </div>
        <GameCard
          v-if="face"
          :face="face"
          size="lg"
        />
        <GameRound
          :round="round"
          :done="played"
          @move="onMove"
        />
      </div>

      <div
        v-else-if="shown"
        :key="`q${at}`"
        class="space-y-3"
        data-testid="preview-question"
      >
        <p class="text-sm font-semibold text-muted">
          {{ t('player.question', { n: at + 1 }) }}
        </p>
        <QuestionView
          v-model="given"
          :question="shown"
          :disabled="!!marked"
          :reveal="marked && question ? { key: choiceKey(question.answer), parts: marked.parts, correct: marked.correct } : null"
          with-passage
        />
      </div>

      <div
        v-else-if="stage === 'end'"
        class="m-auto flex flex-col items-center gap-4 py-8 text-center"
        data-testid="preview-end"
      >
        <img
          src="/img/mascot-cheer.webp"
          alt=""
          class="h-40"
        >
        <p class="text-2xl font-extrabold text-highlighted">
          {{ stages.length > 1 ? t('les.completed') : t('les.soon') }}
        </p>
        <p
          v-if="score.total"
          class="text-toned"
        >
          {{ t('player.score', { correct: score.right, total: score.total }) }}
        </p>
      </div>

      <UIcon
        v-else-if="loading"
        name="i-lucide-loader-circle"
        class="m-auto size-8 animate-spin text-primary"
      />
    </main>

    <footer
      class="space-y-3 border-t-2 px-4 py-4"
      :class="!verdict ? 'border-default' : verdict.right ? 'border-success-200 bg-success-50 dark:border-success-800 dark:bg-success-950' : 'border-error-200 bg-error-50 dark:border-error-800 dark:bg-error-950'"
    >
      <div
        v-if="verdict"
        class="space-y-1.5"
        role="status"
      >
        <p
          class="text-xl font-extrabold"
          :class="verdict.right ? 'text-success-700 dark:text-success-300' : 'text-error-700 dark:text-error-300'"
        >
          {{ verdict.right ? t('fb.praise1') : t('fb.wrong') }}
        </p>
        <p
          v-if="verdict.answer"
          class="text-sm text-toned"
        >
          {{ t('fb.correctAnswer') }}: <MathText
            :text="verdict.answer"
            inline
            class="font-semibold"
          />
        </p>
        <details
          v-if="verdict.solution"
          class="text-sm"
        >
          <summary class="cursor-pointer font-semibold text-highlighted">
            {{ t('prac.solution') }}
          </summary>
          <MathText
            :text="verdict.solution"
            class="mt-2"
          />
        </details>
      </div>
      <UButton
        v-if="stage === 'lecture'"
        :label="after"
        size="xl"
        block
        data-testid="preview-next"
        @click="next"
      />
      <UButton
        v-else-if="stage === 'end'"
        :label="t('player.retry')"
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="outline"
        size="xl"
        block
        data-testid="preview-next"
        @click="restart"
      />
      <UButton
        v-else-if="stage === 'questions' && !marked"
        :label="t('player.submit')"
        size="xl"
        block
        :disabled="isBlank(given)"
        data-testid="preview-check"
        @click="check"
      />
      <UButton
        v-else
        :label="verdict ? t('player.next') : 'Skip'"
        :color="!verdict ? 'neutral' : verdict.right ? 'success' : 'error'"
        :variant="verdict ? 'solid' : 'ghost'"
        size="xl"
        block
        data-testid="preview-next"
        @click="next"
      />
    </footer>
  </div>
</template>
