<script setup lang="ts">
/**
 * Playing a contest (the daily challenge, a room or a duel): one multiple-choice question at a
 * time on a clock, big coloured answer buttons, points for right and fast answers.
 */
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const id = Number(route.params.id)
const showError = useApiError()
const sfx = useSfx()
useHead({ bodyAttrs: { class: 'game' } })
useSeoMeta({ title: () => t('nav2.contests'), robots: 'noindex' })

interface PlayState { id: number, kind: string, roomId: number | null, total: number, answered: number, score: number, correct: number, xp: number, finished: boolean, answers: { correct: boolean, points: number }[], rank: number | null, players: number }
interface Next { index: number, total: number, score: number, limitMs: number, leftMs: number, question: PublicQuestion }
interface Marked { correct: boolean, points: number, score: number, key: string | string[] | Record<string, string> | null, answer: string, done: boolean, coins: number }

const { data: state, refresh } = await useFetch<PlayState>(`/api/plays/${id}`)
if (!state.value) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
const backTo = computed(() => (state.value?.roomId ? `/app/contests/room/${state.value.roomId}` : '/app/contests'))
// Leaving with X: the room page must not send the player straight back in.
const closeTo = computed(() => (state.value?.roomId ? `${backTo.value}?left=1` : backTo.value))

const current = ref<Next | null>(null)
const picked = ref<string | null>(null)
const result = ref<Marked | null>(null)
const coins = ref(0)
const score = ref(state.value.score)
const loading = ref(false)

// The clock: counts down from what the server says is left.
const left = ref(0)
let deadline = 0
let timer: ReturnType<typeof setInterval> | undefined
function startClock(ms: number) {
  deadline = Date.now() + ms
  left.value = ms
  clearInterval(timer)
  timer = setInterval(() => {
    left.value = Math.max(0, deadline - Date.now())
    if (left.value <= 0) {
      clearInterval(timer)
      if (!result.value) answer(null)
    }
  }, 100)
}
// The pauses between questions; cleared on leaving, so nothing fires after the player has gone.
let step: ReturnType<typeof setTimeout> | undefined
let gone = false
onBeforeUnmount(() => {
  gone = true
  clearInterval(timer)
  clearTimeout(step)
})
const secondsLeft = computed(() => Math.ceil(left.value / 1000))

async function loadNext() {
  if (gone) return
  loading.value = true
  picked.value = null
  result.value = null
  try {
    current.value = await $fetch<Next>(`/api/plays/${id}/next`, { method: 'POST', body: { lang: locale.value } })
    startClock(current.value.leftMs)
  } catch (e: unknown) {
    const status = e as { statusMessage?: string, data?: { statusMessage?: string } }
    const msg = status?.data?.statusMessage ?? status?.statusMessage
    if (msg === 'finished') await refresh()
    else if (msg === 'not_started') await navigateTo(backTo.value)
    else showError(e)
  } finally {
    loading.value = false
  }
}

async function answer(letter: string | null) {
  if (!current.value || result.value || picked.value !== null) return
  picked.value = letter ?? ''
  clearInterval(timer)
  try {
    const r = await $fetch<Marked>(`/api/plays/${id}/answer`, { method: 'POST', body: { given: letter, lang: locale.value } })
    result.value = r
    score.value = r.score
    sfx.play(r.correct ? 'right' : 'wrong')
    if (r.done) coins.value = r.coins
    if (!gone) step = setTimeout(r.done ? finish : loadNext, 1400)
  } catch (e) {
    showError(e)
    picked.value = null
  }
}

async function finish() {
  if (gone) return
  await refresh()
  if (state.value?.roomId) return navigateTo(backTo.value)
  sfx.play('finish')
  if ((state.value?.correct ?? 0) >= Math.ceil((state.value?.total ?? 1) * 0.6)) celebrate()
  refreshNuxtData(['contests', 'game'])
}

onMounted(() => {
  if (!state.value?.finished) loadNext()
})

// Kahoot-like colours for the four answers.
const COLORS = ['error', 'primary', 'warning', 'success'] as const
const ICONS = ['i-lucide-triangle', 'i-lucide-diamond', 'i-lucide-circle', 'i-lucide-square']
function optionColor(i: number) {
  if (!result.value) return COLORS[i % 4]!
  const letter = LETTERS[i]!
  if (letter === result.value.key) return 'success'
  if (letter === picked.value) return 'error'
  return 'neutral'
}
function optionVariant(i: number) {
  if (!result.value) return 'solid'
  const letter = LETTERS[i]!
  return letter === result.value.key || letter === picked.value ? 'solid' : 'outline'
}
</script>

<template>
  <div class="game flex min-h-dvh flex-col bg-default">
    <header class="mx-auto flex w-full max-w-4xl items-center gap-3 px-4 py-3 sm:px-6">
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        :to="closeTo"
        :aria-label="t('common.close')"
        data-testid="play-close"
      />
      <div
        v-if="current && !state?.finished"
        class="flex-1 space-y-1"
      >
        <div class="flex items-center justify-between text-sm font-bold text-muted">
          <span>{{ t('play.question', { n: current.index + 1, total: current.total }) }}</span>
          <span
            class="tabular"
            :class="secondsLeft <= 5 ? 'text-error' : ''"
          >{{ secondsLeft }}s</span>
        </div>
        <UProgress
          :model-value="left"
          :max="current.limitMs"
          :color="secondsLeft <= 5 ? 'error' : 'primary'"
          size="lg"
        />
      </div>
      <div
        v-else
        class="flex-1"
      />
      <UBadge
        :label="String(score)"
        icon="i-lucide-star"
        color="warning"
        variant="soft"
        size="xl"
        class="font-extrabold tabular"
        data-testid="play-score"
      />
    </header>

    <!-- Result of the daily challenge -->
    <main
      v-if="state?.finished && !state.roomId"
      class="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-4 py-8 text-center"
      data-testid="play-result"
    >
      <img
        src="/img/game/mascot-trophy.webp"
        alt=""
        class="size-40 animate-pop"
      >
      <div class="space-y-1">
        <h1 class="text-3xl font-extrabold text-highlighted">
          {{ t('play.done') }}
        </h1>
        <p
          v-if="state.rank"
          class="text-lg font-semibold text-muted"
        >
          {{ t('play.rank', { rank: state.rank, n: state.players }) }}
        </p>
      </div>
      <div class="grid w-full grid-cols-3 gap-3">
        <UCard :ui="{ body: 'p-3 sm:p-4 space-y-1' }">
          <p class="text-2xl font-extrabold text-warning-600 tabular dark:text-warning-400">
            {{ state.score }}
          </p>
          <p class="text-xs font-bold text-muted">
            {{ t('play.points') }}
          </p>
        </UCard>
        <UCard :ui="{ body: 'p-3 sm:p-4 space-y-1' }">
          <p class="text-2xl font-extrabold text-success tabular">
            {{ state.correct }}/{{ state.total }}
          </p>
          <p class="text-xs font-bold text-muted">
            {{ t('play.right') }}
          </p>
        </UCard>
        <UCard :ui="{ body: 'p-3 sm:p-4 space-y-1' }">
          <p class="text-2xl font-extrabold text-xp tabular">
            +{{ state.xp }}
          </p>
          <p class="text-xs font-bold text-muted">
            XP
          </p>
        </UCard>
      </div>
      <div class="flex gap-1.5">
        <UBadge
          v-for="(a, i) in state.answers"
          :key="i"
          :icon="a.correct ? 'i-lucide-check' : 'i-lucide-x'"
          :color="a.correct ? 'success' : 'error'"
          variant="solid"
          size="xl"
          square
        />
      </div>
      <UAlert
        v-if="coins"
        :title="t('play.coins', { n: coins })"
        color="warning"
        variant="soft"
        icon="i-lucide-coins"
      />
      <div class="flex w-full flex-col gap-2 sm:flex-row">
        <UButton
          :label="t('play.back')"
          to="/app/contests"
          size="xl"
          block
        />
        <UButton
          :label="t('nav2.ranking')"
          to="/app/ranking"
          color="neutral"
          variant="outline"
          size="xl"
          block
        />
      </div>
    </main>

    <main
      v-else-if="current"
      class="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-6 px-4 pb-8 sm:px-6"
    >
      <UCard
        :ui="{ body: 'flex min-h-48 flex-col items-center justify-center gap-4 p-6 text-center text-xl font-semibold text-highlighted sm:min-h-64 sm:text-2xl' }"
      >
        <MathText :text="current.question.stem" />
        <QuestionFigure
          v-if="current.question.figure"
          :figure="current.question.figure"
          class="w-full max-w-md text-base font-normal [&_img]:mx-auto [&_svg]:max-h-[38vh]"
          data-testid="play-figure"
        />
      </UCard>

      <div
        class="relative grid gap-3 sm:grid-cols-2"
        data-testid="play-options"
      >
        <UButton
          v-for="(o, i) in current.question.options ?? []"
          :key="i"
          :color="optionColor(i)"
          :variant="optionVariant(i)"
          size="xl"
          class="min-h-20 justify-start gap-3 px-5 text-left text-lg"
          :disabled="!!picked && !result"
          :class="result && LETTERS[i] === picked && !result.correct ? 'animate-shake' : ''"
          :data-testid="`opt-${LETTERS[i]}`"
          @click="answer(LETTERS[i]!)"
        >
          <template #leading>
            <UIcon
              :name="ICONS[i % 4]!"
              class="size-6 shrink-0"
            />
          </template>
          <MathText
            :text="o"
            inline
          />
        </UButton>
      </div>

      <div
        v-if="result"
        class="flex items-center justify-center gap-3 text-xl font-extrabold animate-pop"
        :class="result.correct ? 'text-success' : 'text-error'"
        data-testid="play-feedback"
      >
        <UIcon
          :name="result.correct ? 'i-lucide-circle-check' : picked ? 'i-lucide-circle-x' : 'i-lucide-alarm-clock-off'"
          class="size-7"
        />
        <span v-if="result.correct">{{ t('play.plus', { n: result.points }) }}</span>
        <span v-else-if="picked">{{ t('play.wrong') }}</span>
        <span v-else>{{ t('play.timeUp') }}</span>
      </div>
    </main>

    <main
      v-else
      class="flex flex-1 items-center justify-center"
    >
      <UIcon
        name="i-lucide-loader-circle"
        class="size-10 animate-spin text-primary"
      />
    </main>
  </div>
</template>
