<script setup lang="ts">
/**
 * A round of a game: what it is, the round against the clock (or until the lives are gone), and the
 * result. Each answer is shown right or wrong at once; the server scores the moves again at the end.
 */
import { ARCADE_LOOK, ARCADE_PAUSE } from '#shared/look'

definePageMeta({ layout: false, middleware: 'auth', validate: r => ARCADE_GAMES.includes(r.params.game as ArcadeGame) })
const { t, locale } = useI18n()
const route = useRoute()
const showError = useApiError()
const sound = useGameSound()
const game = route.params.game as ArcadeGame
useSeoMeta({ title: () => t(`g.games.${game}`), robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })

const { data: games } = await useFetch<ArcadeView>('/api/games', { key: 'games', query: { lang: locale } })
const best = computed(() => games.value?.games.find(g => g.game === game)?.best ?? 0)

const round = ref<ArcadeRound | null>(null)
const starting = ref(false)
const moves = ref<ArcadeMove[]>([])
const at = ref(0)
const done = ref<{ move: ArcadeMove, right: boolean } | null>(null)
/** Seconds left, and whether the round is over. */
const seconds = ARCADE_SECONDS[game]
const left = ref(seconds)
const ended = ref(false)
const result = ref<ArcadeResult | null>(null)
const notSaved = ref(false)
let deadline = 0
let clock: ReturnType<typeof setInterval> | undefined
let pause: ReturnType<typeof setTimeout> | undefined

const items = computed(() => round.value?.items ?? [])
const item = computed(() => items.value[at.value])
const now = computed(() => arcadeScore(game, items.value, moves.value))
const lives = computed(() => ARCADE_LIVES - (now.value.answered - now.value.correct))
const combo = computed(() => comboOf(now.value.run))

async function start() {
  starting.value = true
  try {
    round.value = await $fetch<ArcadeRound>('/api/games', { method: 'POST', body: { game, lang: locale.value } })
    moves.value = []
    at.value = 0
    done.value = null
    ended.value = false
    result.value = null
    left.value = seconds
    deadline = Date.now() + seconds * 1000
    clearInterval(clock)
    if (seconds) {
      clock = setInterval(() => {
        left.value = Math.max(0, (deadline - Date.now()) / 1000)
        if (!left.value) finish()
      }, 200)
    }
  } catch (e) {
    if ((e as { statusCode?: number }).statusCode === 409) useToast().add({ title: t('g.games.few'), color: 'warning' })
    else showError(e)
  } finally {
    starting.value = false
  }
}
function onMove(move: ArcadeMove) {
  if (done.value || ended.value || !item.value) return
  const right = isHit(item.value, move)
  moves.value.push(move)
  done.value = { move, right }
  sound(right ? 'correct' : 'wrong')
  // Everything is in order: the seconds left count from here, not from after the pause.
  const last = at.value === items.value.length - 1 || (game === 'rain' && lives.value <= 0)
  if (last) clearInterval(clock)
  pause = setTimeout(() => {
    if (ended.value) return
    if (last) return finish()
    done.value = null
    at.value++
  }, ARCADE_PAUSE[game][right ? 'right' : 'wrong'])
}
async function finish() {
  ended.value = true
  notSaved.value = false
  clearInterval(clock)
  clearTimeout(pause)
  try {
    result.value = await $fetch<ArcadeResult>(`/api/games/${round.value!.id}`, { method: 'POST', body: { moves: moves.value, left: left.value } })
    sound('game_end')
    if (result.value.record && result.value.correct) celebrate()
    refreshGame()
    refreshNuxtData('games')
  } catch {
    notSaved.value = true
  }
}
onBeforeUnmount(() => {
  clearInterval(clock)
  clearTimeout(pause)
})

/** Leaving midway asks first, whether by the cross or the browser's back button; the clock goes on meanwhile. */
const asking = ref(false)
let leaving = false
const playing = computed(() => !!round.value && !ended.value && moves.value.length > 0)
const leave = () => {
  leaving = true
  return navigateTo('/app/quests')
}
onBeforeRouteLeave(() => {
  if (leaving || !playing.value) return true
  asking.value = true
  return false
})
const urgent = computed(() => (seconds ? left.value <= 10 : lives.value <= 1))
</script>

<template>
  <div class="game flex min-h-dvh flex-col bg-default">
    <main class="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div class="flex h-14 items-center gap-3 sm:h-20">
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="xl"
          class="-ms-3 size-12 justify-center rounded-full"
          :aria-label="t('g.games.close')"
          data-testid="game-close"
          @click="playing ? (asking = true) : leave()"
        />
        <template v-if="round && !ended">
          <div
            class="h-2.5 flex-1 overflow-hidden rounded-full bg-accented"
            role="progressbar"
            aria-valuemin="0"
            :aria-valuemax="seconds || ARCADE_LIVES"
            :aria-valuenow="seconds ? Math.ceil(left) : lives"
            :aria-label="seconds ? t('g.games.seconds', { n: Math.ceil(left) }) : t('g.games.lives', { n: lives })"
          >
            <div
              class="h-full rounded-full transition-[width] duration-200 ease-linear"
              :class="urgent ? 'bg-error' : ''"
              :style="{ width: `${(seconds ? left / seconds : lives / ARCADE_LIVES) * 100}%`, ...(urgent ? {} : { background: ARCADE_LOOK[game].from }) }"
            />
          </div>
          <span
            class="flex min-w-12 items-center justify-end gap-1 font-extrabold tabular"
            :class="urgent ? 'text-error' : 'text-highlighted'"
            data-testid="left"
          ><UIcon
            :name="seconds ? 'i-lucide-timer' : 'i-lucide-heart'"
            class="size-5"
          />{{ seconds ? Math.ceil(left) : lives }}</span>
        </template>
      </div>

      <!-- Before the round -->
      <div
        v-if="!round"
        class="flex flex-1 flex-col"
        data-testid="intro"
      >
        <div class="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <ArcadeTile
            :game="game"
            class="size-24! rounded-3xl!"
          />
          <h1 class="text-2xl font-extrabold text-highlighted">
            {{ t(`g.games.${game}`) }}
          </h1>
          <p class="max-w-sm text-toned">
            {{ t(`g.games.about.${game}`) }}
          </p>
          <p
            v-if="best"
            class="flex items-center gap-1.5 rounded-full bg-violet-soft px-3.5 py-1.5 font-bold text-primary tabular"
          >
            <UIcon
              name="i-lucide-trophy"
              class="size-4.5"
            />{{ t('g.games.best', { n: best }) }}
          </p>
        </div>
        <UButton
          :label="t('g.games.start')"
          size="xl"
          block
          autofocus
          :loading="starting"
          data-testid="start"
          @click="start"
        />
      </div>

      <!-- The round -->
      <div
        v-else-if="!ended && item"
        class="flex flex-1 flex-col gap-3"
      >
        <div class="flex min-h-9 items-center justify-between gap-3">
          <h1 class="text-toned">
            {{ item.kind === 'claim' && item.sub ? t('g.games.ask.means') : t(`g.games.ask.${game}`) }}
          </h1>
          <div class="flex shrink-0 items-center gap-2 font-extrabold tabular">
            <span
              v-if="game === 'swipe' ? combo > 1 : now.run >= 3"
              :key="now.run"
              class="animate-pop flex items-center gap-1 rounded-full bg-flame-soft px-2.5 py-1 text-sm text-orange-700 dark:text-orange-300"
              data-testid="run"
            ><UIcon
              name="i-lucide-flame"
              class="size-4"
            />{{ game === 'swipe' ? `×${combo}` : now.run }}</span>
            <span
              class="rounded-full bg-elevated px-3 py-1 text-highlighted"
              :aria-label="t('g.games.points', { n: now.score })"
              data-testid="score"
            >{{ now.score }}</span>
          </div>
        </div>
        <div
          :key="`${round.id}-${at}`"
          class="game-in flex flex-1 flex-col"
          :data-at="at"
        >
          <ArcadeClaim
            v-if="item.kind === 'claim'"
            :item="item"
            :done="done"
            @move="onMove"
          />
          <ArcadeOrder
            v-else-if="item.kind === 'order'"
            :item="item"
            :done="done"
            @move="onMove"
          />
          <ArcadePick
            v-else-if="item.kind === 'pick'"
            :item="item"
            :done="done"
            :fall="game === 'rain' ? fallTime(now.correct - (done?.right ? 1 : 0)) : undefined"
            @move="onMove"
          />
          <ArcadeSum
            v-else
            :item="item"
            :done="done"
            @move="onMove"
          />
        </div>
      </div>

      <!-- After it -->
      <div
        v-else-if="result"
        class="flex flex-1 flex-col"
        data-testid="result"
      >
        <div class="flex flex-1 flex-col items-center justify-center gap-4 py-6 text-center">
          <img
            :src="result.record && result.correct ? '/img/games/results.webp' : result.correct ? '/img/mascot-cheer.webp' : '/img/game/mascot-oops.webp'"
            alt=""
            class="size-32 object-contain"
          >
          <h1 class="text-2xl font-extrabold text-highlighted">
            {{ result.record && result.correct ? t('g.games.newBest') : t('g.games.over') }}
          </h1>
          <div>
            <p
              class="text-6xl leading-none font-extrabold text-primary tabular"
              data-testid="final"
            >
              {{ result.score }}
            </p>
            <p class="mt-2 text-muted">
              {{ t(`g.games.${game === 'order' || game === 'steps' ? 'built' : 'correct'}`, { n: result.correct }) }}
            </p>
          </div>
          <div class="flex flex-wrap justify-center gap-2 font-bold tabular">
            <span
              v-if="result.best"
              class="flex items-center gap-1.5 rounded-full bg-violet-soft px-3.5 py-1.5 text-primary"
            ><UIcon
              name="i-lucide-trophy"
              class="size-4.5"
            />{{ t('g.games.best', { n: result.best }) }}</span>
            <span
              v-if="result.xp"
              class="flex items-center gap-1.5 rounded-full bg-elevated px-3.5 py-1.5 text-highlighted"
              data-testid="xp"
            ><UIcon
              name="i-lucide-zap"
              class="size-4.5 text-xp"
            />+{{ result.xp }} XP</span>
            <span
              v-if="result.streakUp"
              class="flex items-center gap-1.5 rounded-full bg-flame-soft px-3.5 py-1.5 text-highlighted"
            ><UIcon
              name="i-lucide-flame"
              class="size-4.5 text-flame"
            />{{ t('g.play.streak', { n: result.streak }) }}</span>
          </div>
          <p
            v-if="result.capped"
            class="max-w-sm text-sm text-muted"
          >
            {{ t('g.games.capped') }}
          </p>
        </div>
        <div class="space-y-3">
          <UButton
            :label="t('g.games.again')"
            size="xl"
            block
            autofocus
            :loading="starting"
            data-testid="again"
            @click="start"
          />
          <UButton
            :label="t('g.games.close')"
            color="neutral"
            variant="outline"
            size="xl"
            block
            data-testid="done"
            @click="leave"
          />
        </div>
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
            @click="finish"
          />
        </template>
        <UIcon
          v-else
          name="i-lucide-loader-circle"
          class="size-9 animate-spin text-primary"
        />
      </div>
    </main>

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
        data-testid="game-quit"
        @click="leave"
      />
    </BottomSheet>
  </div>
</template>
