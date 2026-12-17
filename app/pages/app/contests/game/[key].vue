<script setup lang="ts">
/**
 * Quick maths games played in the browser for 60 seconds: mental arithmetic, true or false
 * equations, and comparing two expressions. The score is saved and ranked for the week.
 */
definePageMeta({ layout: false, middleware: 'auth' })
const { t } = useI18n()
const route = useRoute()
const key = String(route.params.key) as GameKey
const game = GAMES.find(g => g.key === key)
if (!game) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
const sfx = useSfx()
const showError = useApiError()
useHead({ bodyAttrs: { class: 'game' } })
useSeoMeta({ title: () => t(`games.${key}.name`), robots: 'noindex' })

interface Board { rows: { rank: number, name: string, score: number, me: boolean }[], me: { rank: number, score: number } | null }
const { data: board, refresh: refreshBoard } = await useFetch<Board>('/api/games/board', { query: { game: key, period: 'week' } })

type Phase = 'ready' | 'count' | 'play' | 'over'
const phase = ref<Phase>('ready')
const count = ref(3)
const left = ref(game.seconds * 1000)
const correct = ref(0)
const wrong = ref(0)
const run = ref(0)
const flash = ref<'right' | 'wrong' | null>(null)
const result = ref<{ score: number, xp: number, best: number, record: boolean } | null>(null)

const speed = ref<SpeedTask>(speedTask(0))
const tf = ref<TrueFalseTask>(trueFalseTask(0))
const cmp = ref<CompareTask>(compareTask(0))
const typed = ref('')

function newTask() {
  const level = correct.value
  if (key === 'speed') speed.value = speedTask(level)
  else if (key === 'truefalse') tf.value = trueFalseTask(level)
  else cmp.value = compareTask(level)
  typed.value = ''
}

let timer: ReturnType<typeof setInterval> | undefined
function begin() {
  correct.value = 0
  wrong.value = 0
  run.value = 0
  result.value = null
  count.value = 3
  phase.value = 'count'
  sfx.play('tick')
  timer = setInterval(() => {
    count.value--
    if (count.value > 0) {
      sfx.play('tick')
      return
    }
    clearInterval(timer)
    phase.value = 'play'
    newTask()
    const end = Date.now() + game!.seconds * 1000
    left.value = game!.seconds * 1000
    timer = setInterval(() => {
      left.value = Math.max(0, end - Date.now())
      if (left.value <= 0) over()
    }, 100)
  }, 800)
}
onBeforeUnmount(() => clearInterval(timer))

function mark(ok: boolean) {
  if (phase.value !== 'play') return
  if (ok) {
    correct.value++
    run.value++
    sfx.play(run.value > 0 && run.value % 5 === 0 ? 'combo' : 'right')
  } else {
    wrong.value++
    run.value = 0
    sfx.play('wrong')
  }
  flash.value = ok ? 'right' : 'wrong'
  setTimeout(() => (flash.value = null), 250)
  newTask()
}

// Mental arithmetic: the answer is checked as soon as it has as many digits as the right one.
function press(d: string) {
  if (phase.value !== 'play') return
  if (d === 'del') {
    typed.value = typed.value.slice(0, -1)
    return
  }
  typed.value = (typed.value + d).slice(0, 4)
  const want = String(speed.value.answer)
  if (typed.value.length >= want.length) mark(typed.value === want)
}
function onKey(e: KeyboardEvent) {
  if (phase.value !== 'play') return
  if (key === 'speed') {
    if (/^\d$/.test(e.key)) press(e.key)
    else if (e.key === 'Backspace') press('del')
  } else if (key === 'truefalse') {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'f') mark(!tf.value.truth)
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 't') mark(tf.value.truth)
  } else if (['<', '=', '>'].includes(e.key)) mark(cmp.value.answer === e.key)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

async function over() {
  clearInterval(timer)
  phase.value = 'over'
  sfx.play('finish')
  try {
    result.value = await $fetch('/api/games/score', { method: 'POST', body: { game: key, correct: correct.value, wrong: wrong.value } })
    if (result.value?.record && result.value.score > 0) celebrate()
    refreshBoard()
    refreshNuxtData(['contests', 'game'])
  } catch (e) {
    showError(e)
  }
}
const secondsLeft = computed(() => Math.ceil(left.value / 1000))
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0']
</script>

<template>
  <div class="game flex min-h-dvh flex-col bg-default">
    <header class="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        to="/app/contests"
        :aria-label="t('common.close')"
      />
      <div class="flex-1">
        <UProgress
          v-if="phase === 'play'"
          :model-value="left"
          :max="game!.seconds * 1000"
          :color="secondsLeft <= 10 ? 'error' : 'warning'"
          size="lg"
        />
        <p
          v-else
          class="font-extrabold text-highlighted"
        >
          {{ t(`games.${key}.name`) }}
        </p>
      </div>
      <UBadge
        v-if="phase === 'play'"
        :label="`${secondsLeft}s`"
        icon="i-lucide-timer"
        :color="secondsLeft <= 10 ? 'error' : 'neutral'"
        variant="soft"
        size="xl"
        class="font-extrabold tabular"
      />
    </header>

    <!-- Start -->
    <main
      v-if="phase === 'ready'"
      class="mx-auto grid w-full max-w-5xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_22rem]"
    >
      <UCard :ui="{ body: 'flex h-full flex-col items-center justify-center gap-5 py-10 text-center' }">
        <img
          :src="`/img/game/${key}.webp`"
          alt=""
          class="size-40 animate-bob"
        >
        <h1 class="text-3xl font-extrabold text-highlighted">
          {{ t(`games.${key}.name`) }}
        </h1>
        <p class="max-w-md text-lg text-muted">
          {{ t(`games.${key}.rules`, { n: game!.seconds }) }}
        </p>
        <UButton
          :label="t('games.start')"
          icon="i-lucide-play"
          size="xl"
          class="px-10"
          data-testid="game-start"
          @click="begin"
        />
      </UCard>
      <GameBoard :board="board" />
    </main>

    <!-- 3, 2, 1 -->
    <main
      v-else-if="phase === 'count'"
      class="flex flex-1 items-center justify-center"
    >
      <span
        :key="count"
        class="animate-pop text-9xl font-black text-primary tabular"
      >{{ count }}</span>
    </main>

    <!-- Playing -->
    <main
      v-else-if="phase === 'play'"
      class="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 pb-6 sm:px-6"
    >
      <div class="flex items-center justify-center gap-3">
        <UBadge
          :label="String(correct)"
          icon="i-lucide-check"
          color="success"
          variant="soft"
          size="xl"
          class="tabular"
        />
        <UBadge
          :label="String(wrong)"
          icon="i-lucide-x"
          color="error"
          variant="soft"
          size="xl"
          class="tabular"
        />
        <UBadge
          v-if="run >= 3"
          :label="t('games.run', { n: run })"
          icon="i-lucide-flame"
          color="warning"
          variant="solid"
          size="xl"
          class="animate-pop"
        />
      </div>

      <UCard
        class="flex-1 transition-colors"
        :ui="{ root: flash === 'right' ? 'ring-success game:shadow-[0_4px_0_0_var(--ui-color-success-600)]' : flash === 'wrong' ? 'ring-error game:shadow-[0_4px_0_0_var(--ui-color-error-600)] animate-shake' : '', body: 'flex h-full min-h-44 flex-col items-center justify-center gap-3 text-center' }"
        data-testid="game-task"
      >
        <template v-if="key === 'speed'">
          <p class="text-5xl font-black text-highlighted tabular sm:text-6xl">
            {{ speed.text }}
          </p>
          <p class="min-h-12 text-4xl font-black text-primary tabular">
            {{ typed || '?' }}
          </p>
        </template>
        <p
          v-else-if="key === 'truefalse'"
          class="text-5xl font-black text-highlighted tabular sm:text-6xl"
        >
          {{ tf.text }}
        </p>
        <div
          v-else
          class="flex items-center gap-4 text-4xl font-black text-highlighted tabular sm:text-5xl"
        >
          <span>{{ cmp.left }}</span>
          <span class="text-dimmed">?</span>
          <span>{{ cmp.right }}</span>
        </div>
      </UCard>

      <div
        v-if="key === 'speed'"
        class="grid grid-cols-3 gap-2"
      >
        <UButton
          v-for="k in KEYS"
          :key="k"
          :label="k === 'del' ? undefined : k"
          :icon="k === 'del' ? 'i-lucide-delete' : undefined"
          :color="k === 'del' ? 'neutral' : 'primary'"
          :variant="k === 'del' ? 'outline' : 'soft'"
          size="xl"
          class="h-14 justify-center text-2xl"
          :class="k === '0' ? 'col-start-2' : ''"
          :data-testid="`key-${k}`"
          @click="press(k)"
        />
      </div>
      <div
        v-else-if="key === 'truefalse'"
        class="grid grid-cols-2 gap-3"
      >
        <UButton
          :label="t('games.false')"
          icon="i-lucide-x"
          color="error"
          size="xl"
          class="h-20 justify-center text-xl"
          data-testid="tf-false"
          @click="mark(!tf.truth)"
        />
        <UButton
          :label="t('games.true')"
          icon="i-lucide-check"
          color="success"
          size="xl"
          class="h-20 justify-center text-xl"
          data-testid="tf-true"
          @click="mark(tf.truth)"
        />
      </div>
      <div
        v-else
        class="grid grid-cols-3 gap-3"
      >
        <UButton
          v-for="s in ['<', '=', '>'] as const"
          :key="s"
          :label="s"
          :color="s === '<' ? 'info' : s === '=' ? 'warning' : 'secondary'"
          size="xl"
          class="h-20 justify-center text-4xl font-black"
          :data-testid="`cmp-${s}`"
          @click="mark(cmp.answer === s)"
        />
      </div>
    </main>

    <!-- Over -->
    <main
      v-else
      class="mx-auto grid w-full max-w-5xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_22rem]"
      data-testid="game-over"
    >
      <UCard :ui="{ body: 'flex h-full flex-col items-center justify-center gap-5 py-10 text-center' }">
        <img
          :src="result?.record ? '/img/game/mascot-trophy.webp' : '/img/game/mascot-fire.webp'"
          alt=""
          class="size-36 animate-pop"
        >
        <h1 class="text-3xl font-extrabold text-highlighted">
          {{ result?.record ? t('games.record') : t('games.over') }}
        </h1>
        <div class="grid w-full max-w-md grid-cols-3 gap-3">
          <UCard :ui="{ body: 'p-3 sm:p-4 space-y-1' }">
            <p class="text-2xl font-extrabold text-warning-600 tabular dark:text-warning-400">
              {{ result?.score ?? '…' }}
            </p>
            <p class="text-xs font-bold text-muted">
              {{ t('play.points') }}
            </p>
          </UCard>
          <UCard :ui="{ body: 'p-3 sm:p-4 space-y-1' }">
            <p class="text-2xl font-extrabold text-success tabular">
              {{ correct }}
            </p>
            <p class="text-xs font-bold text-muted">
              {{ t('play.right') }}
            </p>
          </UCard>
          <UCard :ui="{ body: 'p-3 sm:p-4 space-y-1' }">
            <p class="text-2xl font-extrabold text-xp tabular">
              +{{ result?.xp ?? 0 }}
            </p>
            <p class="text-xs font-bold text-muted">
              XP
            </p>
          </UCard>
        </div>
        <p
          v-if="result"
          class="font-semibold text-muted"
        >
          {{ t('games.best', { n: result.best }) }}
        </p>
        <div class="flex w-full max-w-md flex-col gap-2 sm:flex-row">
          <UButton
            :label="t('games.again')"
            icon="i-lucide-rotate-ccw"
            size="xl"
            block
            data-testid="game-again"
            @click="begin"
          />
          <UButton
            :label="t('play.back')"
            to="/app/contests"
            color="neutral"
            variant="outline"
            size="xl"
            block
          />
        </div>
      </UCard>
      <GameBoard :board="board" />
    </main>
  </div>
</template>
