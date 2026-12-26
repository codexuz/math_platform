<script setup lang="ts">
/**
 * A lesson, review, test or mock test (?mock=1) played as learners meet it, for the phone on its page in the builder:
 * the lecture, the words, then each exercise (what it is about, its questions or practice), then the
 * result. Hidden lessons work too, and nothing is
 * saved or counted. The page around it says which part to open and in which language.
 */
import { solution } from '#shared/look'

definePageMeta({ layout: false, middleware: 'admin' })
useSeoMeta({ title: 'Preview · Admin', robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const id = Number(useRoute().params.id)
const { t, locale, loadLocaleMessages } = useI18n()
const { speak, hush } = useSpeech()
const mock = useRoute().query.mock === '1'
type Played = Pick<LessonData, 'shown' | 'words' | 'questions'> & { lesson: Pick<LessonData['lesson'], 'kind' | 'title' | 'questionIds'>, mates: Pick<BuilderStep, 'kind' | 'exercises'>[], exercises: BuilderExercise[] }
/** A mock test is played as a test: it has questions and nothing else. */
const asPlayed = (d: LessonData | MockData): Played => ('mock' in d ? { lesson: { kind: 'test', title: d.mock.title, questionIds: d.mock.questionIds }, questions: d.questions, shown: [], words: [], mates: [], exercises: [] } : d)
const { data, error, refresh } = await useFetch(`/api/admin/${mock ? 'mocks' : 'lessons'}/${id}`, { key: `preview-${mock ? 'mock-' : ''}${id}`, query: { lang: locale }, transform: (d: unknown) => asPlayed(d as LessonData | MockData) })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
const kind = computed(() => data.value!.lesson.kind)
const title = computed(() => pickLang(data.value!.lesson.title, locale.value))
const lang = computed(() => locale.value as Lang3)
/** One thing after another: a stage is the lecture, the words, a review's rounds, an exercise, a test or the end. */
type Stage = { kind: 'lecture' | 'words' | 'review' | 'test' | 'end' } | { kind: 'exercise', x: BuilderExercise }
const lecture = computed(() => data.value!.shown.filter(b => b.kind !== 'words'))
const stages = computed((): Stage[] => {
  const d = data.value!
  if (kind.value === 'review') return [...(d.mates.some(m => m.kind === 'lesson' && m.exercises) ? [{ kind: 'review' as const }] : []), { kind: 'end' }]
  if (kind.value === 'test') return [...(d.lesson.questionIds.length ? [{ kind: 'test' as const }] : []), { kind: 'end' }]
  return [
    ...(lecture.value.length ? [{ kind: 'lecture' as const }] : []), ...(d.words.length ? [{ kind: 'words' as const }] : []),
    ...d.exercises.filter(x => !x.gap).map(x => ({ kind: 'exercise' as const, x })), { kind: 'end' }
  ]
})
const step = ref(0)
const stage = computed(() => stages.value[step.value] ?? { kind: 'end' as const })
const exercise = computed(() => (stage.value.kind === 'exercise' ? stage.value.x : null))
/** An exercise opens with its rules. */
const intro = ref(false)
const at = ref(0)
const score = reactive({ right: 0, total: 0 })
const scroller = useTemplateRef<HTMLElement>('scroller')
const say = (l: Localized | null | undefined) => (l?.uz ? pickLang(l, locale.value) || l.uz : null)
const nameOf = (x: BuilderExercise) => say(x.title) ?? x.name

// ---------- Practice ----------
const rounds = ref<Round[]>([])
const loading = ref(false)
const plays = computed(() => stage.value.kind === 'review' || !!exercise.value?.game)
async function deal() {
  loading.value = true
  const game = exercise.value?.game
  rounds.value = (await $fetch<{ rounds: Round[] }>(`/api/admin/lessons/${id}/rounds`, { method: 'POST', body: { activities: game ? [game] : [], lang: locale.value } }).catch(() => ({ rounds: [] }))).rounds
  loading.value = false
}
const round = computed(() => (plays.value && !intro.value ? rounds.value[at.value] ?? null : null))
const played = ref<{ right: boolean } | null>(null)
watch(round, (r) => { if (r && r.game !== 'meet') speak(r.say) })
function onMove(m: Move) {
  const r = round.value
  if (!r || played.value) return
  if (r.game === 'meet') return next()
  played.value = { right: isRight(r, m) }
  score.total++
  if (played.value.right) score.right++
  speak(r.said)
}

// ---------- Questions ----------
const questions = computed(() => (stage.value.kind === 'test' ? data.value!.lesson.questionIds : exercise.value && !exercise.value.game ? exercise.value.questionIds : []).flatMap(q => data.value!.questions[q] ?? []))
const question = computed(() => (intro.value ? null : questions.value[at.value] ?? null))
const shown = computed(() => (question.value ? toPublic(question.value, lang.value) : null))
const material = computed((): MaterialView | null => {
  const m = exercise.value?.material
  return m ? { title: say(m.title), passage: say(m.passage), audio: m.audio ?? null, plays: m.plays ?? 0, transcript: null } : null
})
const given = ref<Given | null>(null)
const marked = ref<ReturnType<typeof markAnswer> | null>(null)
function check() {
  if (!question.value) return
  const m = markAnswer(question.value.answer, given.value)
  if (!m.waiting) score.total++
  if (m.correct) score.right++
  // A test, and an exercise that says so, show no answers on the way.
  if (kind.value === 'test' || exercise.value?.settings.answers !== 'each') return next()
  marked.value = m
}

// ---------- Going through ----------
async function enter(to: number, n = 0, open = false) {
  hush()
  step.value = Math.min(to, stages.value.length - 1)
  at.value = n
  intro.value = !!exercise.value && !open
  played.value = null
  marked.value = null
  given.value = null
  if (plays.value) await deal()
  await nextTick()
  scroller.value?.scrollTo({ top: 0 })
}
function next() {
  if (intro.value) {
    intro.value = false
    return
  }
  const count = plays.value ? rounds.value.length : questions.value.length
  if (at.value + 1 < count) {
    played.value = null
    marked.value = null
    given.value = null
    at.value++
    if (!material.value) scroller.value?.scrollTo({ top: 0 })
  } else {
    enter(step.value + 1)
  }
}
function restart() {
  Object.assign(score, { right: 0, total: 0 })
  return enter(0)
}
/** "block-12", "words", "games", "exercise-3", "question-34", or null for the start. */
async function openPart(part: string | null) {
  Object.assign(score, { right: 0, total: 0 })
  const n = Number(part?.split('-')[1])
  const find = (test: (s: Stage) => boolean) => stages.value.findIndex(test)
  if (part === 'words' || part === 'games') return enter(Math.max(0, find(s => s.kind === (part === 'words' ? 'words' : 'review'))))
  if (part?.startsWith('exercise-')) return enter(Math.max(0, find(s => s.kind === 'exercise' && s.x.id === n)))
  if (part?.startsWith('question-')) {
    const to = find(s => (s.kind === 'test' ? data.value!.lesson.questionIds.includes(n) : s.kind === 'exercise' && s.x.questionIds.includes(n)))
    if (to < 0) return restart()
    await enter(to, 0, true)
    at.value = Math.max(0, questions.value.findIndex(q => q.id === n))
    return
  }
  await restart()
  if (part?.startsWith('block-')) document.getElementById(part)?.scrollIntoView({ block: 'start' })
}
/** Only this preview changes language; the admin's own choice (a cookie) stays. */
async function setLang(l: Lang3) {
  await loadLocaleMessages(l)
  locale.value = l
  await refresh()
  if (plays.value) await enter(step.value, 0, !intro.value)
}
function onMessage(e: MessageEvent) {
  if (e.origin !== location.origin || !e.data?.preview) return
  if ('lang' in e.data) setLang(e.data.lang)
  if ('part' in e.data) openPart(e.data.part)
}
onMounted(() => {
  window.addEventListener('message', onMessage)
  enter(0)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  hush()
})

const progress = computed(() => {
  if (stage.value.kind === 'end') return 100
  const inside = plays.value ? rounds.value.length : questions.value.length
  return Math.round((step.value + (inside ? at.value / inside : 0)) / Math.max(1, stages.value.length - 1) * 100)
})
const after = computed(() => {
  const n = stages.value[step.value + 1]?.kind
  return t(`les.after.${n === 'words' ? 'words' : n === 'exercise' ? 'exercises' : 'done'}`)
})
const verdict = computed((): { right: boolean, waiting?: boolean, answer: string | null, solution: string | null } | null => {
  if (played.value) return { right: played.value.right, answer: played.value.right || !round.value ? null : solution(round.value, { yes: t('g.play.true'), no: t('g.play.false') }), solution: null }
  if (marked.value?.waiting) return { right: true, waiting: true, answer: null, solution: null }
  if (marked.value && question.value) return { right: marked.value.correct, answer: marked.value.correct ? null : describeAnswer(question.value.answer, question.value.type, pickLang(question.value.content, locale.value), lang.value), solution: pickLang(question.value.content, locale.value).solution || null }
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
        v-if="stage.kind === 'lecture'"
        class="space-y-4"
        data-testid="preview-lecture"
      >
        <h1 class="text-2xl font-bold text-highlighted">
          {{ title }}
        </h1>
        <LessonBlockCard
          v-for="(b, i) in lecture"
          :key="b.id"
          :block="b"
          :step="i + 1"
        />
      </div>

      <div
        v-else-if="stage.kind === 'words'"
        data-testid="preview-words"
      >
        <h1 class="text-2xl font-bold text-highlighted">
          {{ t('hub.vocabulary') }}
        </h1>
        <div class="divide-y divide-default">
          <WordRow
            v-for="w in data!.words"
            :key="w.key"
            :word="w"
          />
        </div>
      </div>

      <div
        v-else-if="intro && exercise"
        class="m-auto w-full space-y-5 py-4 text-center"
        data-testid="preview-intro"
      >
        <img
          src="/img/prep/mascot-pencil.webp"
          alt=""
          class="mx-auto h-32"
        >
        <h1 class="text-2xl font-extrabold text-highlighted">
          {{ nameOf(exercise) }}
        </h1>
        <p
          v-if="say(exercise.instructions)"
          class="whitespace-pre-line text-toned"
        >
          {{ say(exercise.instructions) }}
        </p>
        <ExerciseFacts
          :exercise="{ form: exercise.form, questions: exercise.settings.pick ?? exercise.questionIds.length, minutes: exercise.settings.minutes, pass: exercise.settings.pass, tries: exercise.settings.tries, used: 0 }"
          class="text-start"
        />
      </div>

      <div
        v-else-if="round"
        :key="`g${step}-${at}`"
        class="flex flex-1 flex-col gap-4"
        data-testid="preview-round"
      >
        <p class="text-xl font-bold text-highlighted">
          <GameLabel :label="t(`g.ask.${round.ask}`, round.vars ?? {})" />
        </p>
        <GamePrompt
          :round="round"
          :done="played"
        />
        <GameRound
          :round="round"
          :done="played"
          @move="onMove"
        />
      </div>

      <ExerciseFrame
        v-else-if="shown"
        :key="`x${step}`"
        :material="material"
        narrow
      >
        <div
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
            :reveal="marked && !marked.waiting && question ? { key: choiceKey(question.answer), parts: marked.parts, correct: marked.correct } : null"
            with-passage
          />
        </div>
      </ExerciseFrame>

      <div
        v-else-if="stage.kind === 'end'"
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
          {{ verdict.waiting ? t('task.sent') : verdict.right ? t('fb.praise1') : t('fb.wrong') }}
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
        v-if="stage.kind === 'lecture' || stage.kind === 'words'"
        :label="after"
        size="xl"
        block
        data-testid="preview-next"
        @click="next"
      />
      <UButton
        v-else-if="intro"
        :label="t('task.start')"
        size="xl"
        block
        data-testid="preview-next"
        @click="next"
      />
      <UButton
        v-else-if="stage.kind === 'end'"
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
        v-else-if="shown && !marked"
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
