<script setup lang="ts">
/**
 * Practising: an exercise (`exercise?id=`), with a lesson's words (`words?id=`), what is due in
 * a course (`review?course=`), or a review step by its id. It goes one round after another, checked on
 * the spot, as in the app. A round that went wrong comes back once at the end; the first try is
 * what is sent. There is no clock and nothing runs out, so every exercise can be finished.
 */
import { solution } from '#shared/look'

definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const { speak, hush } = useSpeech()
const sfx = useSfx()
const id = String(route.params.id)
const review = id === 'review'
const exercise = id === 'exercise' ? Number(route.query.id) : 0
const wordsOf = id === 'words' ? Number(route.query.id) : 0

const play = ref<PlayStart | null>(null)
useSeoMeta({ title: () => play.value?.title || t('g.play.review'), robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const error = ref<string | null>(null)
const queue = ref<number[]>([])
const at = ref(0)
const done = ref<{ right: boolean } | null>(null)
const result = ref<PlayResult | null>(null)
const saving = ref(false)
const notSaved = ref(false)
let moves: Move[] = []
let began = 0

// The language is the one the level was started in: changing it midway would start another play.
async function begin() {
  error.value = null
  try {
    const p = await $fetch<PlayStart>('/api/play', { method: 'POST', body: { lang: locale.value, ...(exercise ? { exerciseId: exercise } : wordsOf ? { wordsOf } : review ? { courseId: Number(route.query.course) } : { lessonId: Number(id) }) } })
    moves = []
    began = Date.now()
    queue.value = p.rounds.map((_, i) => i)
    play.value = p
  } catch (e) {
    const err = e as { statusCode?: number, data?: { statusMessage?: string }, statusMessage?: string }
    error.value = err.statusCode ? (err.data?.statusMessage ?? err.statusMessage ?? 'failed') : 'offline'
  }
}
onMounted(begin)
function replay() {
  result.value = null
  play.value = null
  done.value = null
  at.value = 0
  run.value = 0
  return begin()
}
onBeforeUnmount(hush)

const round = computed(() => (play.value && at.value < queue.value.length ? play.value.rounds[queue.value[at.value]!]! : null))
const again = computed(() => !!play.value && at.value >= play.value.rounds.length)
const answer = computed(() => (round.value && done.value ? solution(round.value, { yes: t('g.play.true'), no: t('g.play.false') }) : null))
/** Right answers in a row, at the first try. */
const run = ref(0)
watch(round, (r) => { if (r && r.game !== 'meet') speak(r.say) })

async function save() {
  if (!play.value) return
  saving.value = true
  notSaved.value = false
  try {
    result.value = await $fetch<PlayResult>(`/api/play/${play.value.id}`, { method: 'POST', body: { moves, seconds: Math.min(3600, Math.round((Date.now() - began) / 1000)) } })
    sfx.play('finish')
    if (result.value.stars === 3) celebrate()
    note(result.value)
    refreshGame()
  } catch {
    notSaved.value = true
  } finally {
    saving.value = false
  }
}
const nextButton = useTemplateRef<{ $el: HTMLElement }>('nextButton')
function next() {
  done.value = null
  at.value++
  if (at.value >= queue.value.length) save()
}
async function onMove(move: Move) {
  const r = round.value
  if (!r || done.value) return
  if (!again.value) moves[queue.value[at.value]!] = move
  if (r.game === 'meet') return next()
  const right = isRight(r, move)
  sfx.play(right ? 'right' : 'wrong')
  if (!right && !again.value) queue.value.push(queue.value[at.value]!)
  run.value = right && !again.value ? run.value + 1 : 0
  speak(r.said)
  done.value = { right }
  await nextTick()
  nextButton.value?.$el?.focus?.({ preventScroll: true })
}

/** Leaving midway asks first, whether by the cross or the browser's back button. */
const asking = ref(false)
let leaving = false
const playing = computed(() => !!play.value && !result.value && at.value > 0)
const leave = () => {
  leaving = true
  return navigateTo(exercise ? `/app/exercise/${exercise}` : wordsOf ? `/app/lesson/${wordsOf}/vocabulary` : '/app')
}
const { note } = useSettled()
const { data: about } = useFetch<ExerciseView>(`/api/exercises/${exercise}`, { immediate: !!exercise, server: false, lazy: true, query: { lang: locale } })
onBeforeRouteLeave(() => {
  if (leaving || !playing.value) return true
  asking.value = true
  return false
})
const errorText = computed(() => {
  switch (error.value) {
    case 'nothing_due': return t('g.play.nothing')
    case 'offline': return t('g.common.offline')
    case 'locked': return t('g.map.locked')
    case 'premium': return t('g.map.premium')
    case 'no_tries': return t('err.no_tries')
    default: return t('err.generic')
  }
})
</script>

<template>
  <div class="game flex min-h-dvh flex-col bg-default">
    <!-- Results -->
    <main
      v-if="result && about"
      class="w-full px-6"
      data-testid="results"
    >
      <ExerciseResult
        v-bind="result"
        :exercise-id="exercise"
        :lesson-id="about.lesson.id"
        :pass="about.pass"
        :waiting="false"
        game
        @again="replay"
      >
        <p
          v-if="result.streakUp"
          class="flex items-center gap-2 rounded-2xl bg-flame-soft px-4 py-2.5 font-bold text-highlighted"
        >
          <UIcon
            name="i-lucide-flame"
            class="size-6 text-flame"
          />{{ t('g.play.streak', { n: result.streak }) }}
        </p>
      </ExerciseResult>
    </main>
    <main
      v-else-if="result && play"
      class="mx-auto flex w-full max-w-xl flex-1 flex-col px-6 pb-6"
      data-testid="results"
    >
      <div class="flex flex-1 flex-col items-center justify-center gap-5 py-6 text-center">
        <div
          class="flex h-24 items-end justify-center"
          role="img"
          :aria-label="`${result.stars}/3`"
        >
          <span
            v-for="n in 3"
            :key="n"
            :class="[n === 2 ? 'mb-4.5' : '', n <= result.stars ? 'game-star' : '']"
            :style="{ '--at': `${0.15 + n * 0.22}s` }"
          ><PathStar
            :size="n === 2 ? 76 : 60"
            :on="n <= result.stars"
          /></span>
        </div>
        <img
          :src="result.stars === 3 ? '/img/game/mascot-trophy.webp' : '/img/mascot-cheer.webp'"
          alt=""
          class="size-42 object-contain"
        >
        <div class="space-y-1">
          <h1 class="text-2xl font-extrabold text-highlighted">
            {{ result.correct === result.total ? t('g.play.perfect') : t('g.play.done') }}
          </h1>
          <p class="text-muted">
            {{ review ? t('g.play.review') : play.title }}
          </p>
          <p class="text-muted">
            {{ t('g.play.of', { n: result.correct, m: result.total }) }}
          </p>
        </div>
        <div class="flex flex-wrap justify-center gap-x-7 gap-y-2 text-2xl font-extrabold text-highlighted">
          <span class="flex items-center gap-1.5"><UIcon
            name="i-lucide-zap"
            class="size-6.5 text-xp"
          />+{{ result.xp }} XP</span>
          <span
            v-if="result.coins"
            class="flex items-center gap-1.5"
          ><img
            src="/img/game/coin.webp"
            alt=""
            class="size-7"
          >+{{ result.coins }}</span>
        </div>
        <p
          v-if="result.streakUp"
          class="flex items-center gap-2 rounded-2xl bg-flame-soft px-4 py-2.5 font-bold text-highlighted"
        >
          <UIcon
            name="i-lucide-flame"
            class="size-6 text-flame"
          />{{ t('g.play.streak', { n: result.streak }) }}
        </p>
        <p
          v-if="result.chest"
          class="font-bold text-primary"
        >
          {{ t('g.play.chest') }}
        </p>
      </div>
      <UButton
        :label="t('g.play.next')"
        size="xl"
        block
        autofocus
        data-testid="results-next"
        @click="leave"
      />
    </main>

    <!-- It could not start -->
    <main
      v-else-if="error"
      class="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center"
    >
      <img
        :src="error === 'nothing_due' ? '/img/mascot-cheer.webp' : '/img/game/mascot-oops.webp'"
        alt=""
        class="size-32 object-contain"
      >
      <p class="text-lg text-highlighted">
        {{ errorText }}
      </p>
      <div class="w-full max-w-sm space-y-3">
        <UButton
          v-if="!['nothing_due', 'locked', 'premium', 'no_tries'].includes(error)"
          :label="t('g.common.retry')"
          size="xl"
          block
          @click="begin"
        />
        <UButton
          :label="exercise || wordsOf ? t('player.back') : t('g.tabs.map')"
          color="neutral"
          variant="outline"
          size="xl"
          block
          data-testid="play-back"
          @click="leave"
        />
      </div>
    </main>

    <template v-else>
      <main class="mx-auto flex w-full max-w-xl flex-1 flex-col px-5">
        <div class="flex h-14 items-center gap-3 sm:h-20">
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            size="xl"
            class="-ms-3 size-12 justify-center rounded-full"
            :aria-label="t('g.play.quit')"
            data-testid="play-close"
            @click="playing ? (asking = true) : leave()"
          />
          <div class="relative flex-1">
            <p
              v-if="run >= 3"
              :key="run"
              class="animate-pop absolute inset-x-0 -top-5 text-center text-sm font-bold text-orange-700 dark:text-orange-300"
              data-testid="run"
            >
              {{ t('g.play.run', { n: run }) }}
            </p>
            <div
              class="h-2.5 overflow-hidden rounded-full bg-accented"
              role="progressbar"
              aria-valuemin="0"
              :aria-valuemax="queue.length || 1"
              :aria-valuenow="at"
              :aria-label="play?.title || t('g.play.review')"
            >
              <div
                class="h-full rounded-full transition-[width,background-color] duration-350"
                :class="run >= 3 ? 'bg-orange-500' : 'bg-correct'"
                :style="{ width: `${queue.length ? ((at + (done ? 1 : 0)) / queue.length) * 100 : 0}%` }"
              />
            </div>
          </div>
          <span
            v-if="queue.length"
            class="text-sm font-semibold text-muted tabular"
            aria-hidden="true"
          >{{ Math.min(at + 1, queue.length) }}/{{ queue.length }}</span>
        </div>

        <div
          v-if="round"
          :key="at"
          class="game-in flex flex-1 flex-col gap-4 pt-2"
          :class="done ? 'pb-4' : 'pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-8'"
          :data-round="at"
        >
          <p
            v-if="again && !done"
            class="flex items-center gap-1.5 text-sm font-bold text-orange-700 dark:text-orange-300"
          >
            <UIcon
              name="i-lucide-rotate-ccw"
              class="size-4"
            />{{ t('g.play.repeat') }}
          </p>
          <h1 class="text-xl font-bold leading-tight text-highlighted sm:text-2xl">
            <GameLabel :label="t(`g.ask.${round.ask}`, round.vars ?? {})" />
          </h1>
          <GamePrompt
            :round="round"
            :done="done"
          />
          <GameRound
            :round="round"
            :done="done"
            @move="onMove"
          />
        </div>
        <div
          v-else
          class="flex flex-1 flex-col items-center justify-center gap-5 text-center"
        >
          <template v-if="notSaved">
            <img
              src="/img/game/mascot-oops.webp"
              alt=""
              class="size-30 object-contain"
            >
            <p class="text-lg text-highlighted">
              {{ t('g.play.saveFailed') }}
            </p>
            <UButton
              :label="t('g.common.retry')"
              size="xl"
              :loading="saving"
              @click="save"
            />
          </template>
          <UIcon
            v-else
            name="i-lucide-loader-circle"
            class="size-9 animate-spin text-primary"
          />
        </div>
      </main>

      <div
        v-if="done && round"
        class="animate-rise sticky bottom-0 z-30 pb-[max(1rem,env(safe-area-inset-bottom))]"
        :class="done.right ? 'bg-jade-soft' : 'game-wrong'"
        role="status"
        :data-testid="done.right ? 'right' : 'wrong'"
      >
        <div class="mx-auto w-full max-w-xl space-y-3 px-5 pt-4">
          <div class="flex items-start gap-3">
            <span
              class="grid size-9 shrink-0 place-items-center rounded-full text-white"
              :class="done.right ? 'bg-jade-600' : 'bg-red-600'"
            ><UIcon
              :name="done.right ? 'i-lucide-check' : 'i-lucide-x'"
              class="size-5.5"
            /></span>
            <div class="min-w-0 pt-1">
              <p
                class="text-xl font-bold leading-tight"
                :class="done.right ? 'text-jade-700 dark:text-jade-300' : 'text-red-700 dark:text-red-300'"
              >
                {{ done.right ? t(`g.play.right[${at % 4}]`) : t('g.play.wrong') }}
              </p>
              <p
                v-if="answer && (!done.right || round.note)"
                class="mt-1 text-lg font-semibold text-highlighted"
                data-testid="answer"
              >
                <span
                  v-if="!done.right"
                  class="font-normal"
                >{{ t('g.play.answer') }}: </span><GameLabel :label="answer" />
              </p>
              <p
                v-if="!done.right && !again"
                class="mt-0.5 text-sm text-toned"
              >
                {{ t('g.play.wrongSub') }}
              </p>
            </div>
          </div>
          <UButton
            ref="nextButton"
            :label="t('g.play.next')"
            :color="done.right ? 'success' : 'error'"
            size="xl"
            block
            data-testid="next"
            @click="next"
          />
        </div>
      </div>
    </template>

    <BottomSheet
      v-model:open="asking"
      :title="t('g.play.leave')"
      title-hidden
    >
      <div class="flex flex-col items-center gap-2 text-center">
        <img
          src="/img/mascot-think.webp"
          alt=""
          class="size-25 object-contain"
        >
        <p class="text-xl font-extrabold text-highlighted">
          {{ t('g.play.leave') }}
        </p>
        <p class="text-muted">
          {{ t('g.play.leaveSub') }}
        </p>
      </div>
      <UButton
        :label="t('g.play.stay')"
        size="xl"
        block
        @click="asking = false"
      />
      <UButton
        :label="t('g.play.quit')"
        color="neutral"
        variant="ghost"
        size="xl"
        block
        data-testid="play-quit"
        @click="leave"
      />
    </BottomSheet>
  </div>
</template>
