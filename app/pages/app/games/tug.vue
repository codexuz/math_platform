<script setup lang="ts">
/**
 * Tug of war: a rival (any learner of the course, a friend with a code, or the bot) gets the same
 * questions for a minute. The match lives on the server; this page asks for it about once a second
 * and sends the answers so far. Its id stands in the address, so a reload comes back to it.
 */
import { ARCADE_LOOK, ARCADE_PAUSE } from '#shared/look'

definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const showError = useApiError()
const sound = useGameSound()
useSeoMeta({ title: () => t('g.games.tug'), robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const { from, to } = ARCADE_LOOK.tug

const id = ref<number | null>(Number(route.query.m) || null)
const view = ref<TugView | null>(null)
const questions = ref<PickItem[]>([])
const answers = ref<number[]>([])
const done = ref<{ move: number, right: boolean } | null>(null)
/** The clock of this device at the first question and at the end. */
const startsAt = ref(Infinity)
const endsAt = ref(Infinity)
const now = ref(Date.now())
const lost = ref(false)
const busy = ref('')
let poll: ReturnType<typeof setTimeout> | undefined
let pause: ReturnType<typeof setTimeout> | undefined
let tickEvery: ReturnType<typeof setInterval> | undefined
let lastHeard = 0

const phase = computed(() => {
  if (!id.value) return 'lobby'
  if (!view.value) return 'loading'
  if (view.value.phase !== 'playing') return view.value.phase
  return now.value < startsAt.value ? 'ready' : now.value < endsAt.value ? 'match' : 'counting'
})
const mine = computed(() => (phase.value === 'over' ? view.value!.mine : tugRight(questions.value, answers.value)))
const theirs = computed(() => view.value?.theirs ?? 0)
const question = computed(() => questions.value[answers.value.length - (done.value ? 1 : 0)])
const rivalName = computed(() => (view.value?.rival?.bot ? t('g.tug.botName') : view.value?.rival?.name || t('g.tug.rival')))
const secondsLeft = computed(() => Math.max(0, Math.min(TUG_SECONDS, Math.ceil((endsAt.value - now.value) / 1000))))
const count = computed(() => Math.min(3, Math.max(1, Math.ceil((startsAt.value - now.value) / 1000))))

function clear() {
  clearTimeout(poll)
  clearTimeout(pause)
  view.value = null
  questions.value = []
  answers.value = []
  done.value = null
  startsAt.value = endsAt.value = Infinity
  lost.value = false
}
function open(m: number) {
  clear()
  id.value = m
  router.replace({ query: { m } })
  void sync()
}
function close() {
  clear()
  id.value = null
  if (route.query.m) router.replace({ query: {} })
}
const call = (body: TugBody) => $fetch<TugView>(`/api/games/tug/${id.value}`, { method: 'POST', body })
type TugBody = { do: 'sync', answers: number[], known: boolean } | { do: 'bot' | 'leave' | 'rematch' }

function take(v: TugView) {
  lastHeard = Date.now()
  lost.value = false
  if (v.next) return open(v.next)
  const over = v.phase === 'over' && view.value?.phase !== 'over'
  if (v.questions.length) questions.value = v.questions
  // Back after a reload: go on from what was sent.
  if (v.answers.length > answers.value.length) answers.value = v.answers
  if (v.phase === 'playing') {
    // The reply took a while to arrive, so the earliest reckoning is the best one.
    startsAt.value = Math.min(startsAt.value, lastHeard + v.startsIn)
    endsAt.value = Math.min(endsAt.value, lastHeard + v.endsIn)
  }
  view.value = v
  if (over) {
    clearTimeout(pause)
    done.value = null
    sound('game_end')
    if (v.left || v.mine > v.theirs) celebrate()
    refreshGame()
  }
}
/** Asks again and again while there is something to wait for. */
async function sync() {
  clearTimeout(poll)
  const m = id.value
  if (!m) return
  try {
    const v = await call({ do: 'sync', answers: answers.value, known: questions.value.length > 0 })
    if (id.value !== m) return
    take(v)
  } catch (e) {
    if (id.value !== m) return
    if ((e as { statusCode?: number }).statusCode === 404) {
      toast.add({ title: t('g.tug.noRoom'), color: 'warning' })
      return close()
    }
    if (Date.now() - lastHeard > 5000) lost.value = true
  }
  if (id.value !== m) return
  const v = view.value
  // Nothing more can come from a bot, a rival who left, or after the time for a rematch.
  if (v?.phase === 'over' && (v.rival?.bot || v.rematch === 'declined' || Date.now() > endsAt.value + TUG_REMATCH_MS + 40_000)) return
  poll = setTimeout(sync, 1000)
}
async function press(what: 'bot' | 'rematch') {
  busy.value = what
  try {
    take(await call({ do: what }))
  } catch (e) {
    showError(e)
  } finally {
    busy.value = ''
  }
}

async function start(mode: 'random' | 'friend' | 'join' | 'bot') {
  busy.value = mode
  try {
    const r = await $fetch<{ id: number }>('/api/games/tug', { method: 'POST', body: { mode, lang: locale.value, ...(mode === 'join' ? { code: code.value } : {}) } })
    friend.value = false
    code.value = ''
    open(r.id)
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode
    if (status === 404) wrongCode.value = true
    else if (status === 409) toast.add({ title: t('g.games.few'), color: 'warning' })
    else showError(e)
  } finally {
    busy.value = ''
  }
}
const friend = ref(false)
const code = ref('')
const wrongCode = ref(false)
watch(code, (v) => {
  wrongCode.value = false
  const digits = v.replace(/\D/g, '').slice(0, 4)
  if (digits !== v) code.value = digits
})
async function share() {
  const text = t('g.tug.shareText', { code: view.value?.code ?? '' })
  if (navigator.share) return navigator.share({ text }).catch(() => { /* closed without sending */ })
  await navigator.clipboard?.writeText(text).then(() => toast.add({ title: t('g.tug.copied'), icon: 'i-lucide-check', color: 'success' }), () => { /* not allowed */ })
}

function answer(i: number) {
  if (done.value || phase.value !== 'match' || !question.value) return
  const right = question.value.right === i
  answers.value = [...answers.value, i]
  done.value = { move: i, right }
  sound(right ? 'correct' : 'wrong')
  pause = setTimeout(() => { done.value = null }, ARCADE_PAUSE.tug[right ? 'right' : 'wrong'])
}
// The last answers go out the moment the time is up.
watch(phase, (p) => { if (p === 'counting') void sync() })

onMounted(() => {
  lastHeard = Date.now()
  tickEvery = setInterval(() => { now.value = Date.now() }, 200)
  if (id.value) void sync()
})
/** Tells the rival, also when the page is closed. */
const say = () => { if (id.value) void $fetch(`/api/games/tug/${id.value}`, { method: 'POST', body: { do: 'leave' }, keepalive: true }).catch(() => { /* gone already */ }) }
onBeforeUnmount(() => {
  clear()
  clearInterval(tickEvery)
})
function giveUp() {
  say()
  close()
}
const asking = ref(false)
let leaving = false
const busyMatch = computed(() => phase.value === 'ready' || phase.value === 'match')
function cross() {
  if (busyMatch.value) asking.value = true
  else if (phase.value === 'lobby') void leave()
  else giveUp()
}
function leave() {
  leaving = true
  say()
  return navigateTo('/app/quests')
}
onBeforeRouteLeave(() => {
  if (leaving) return true
  if (busyMatch.value) {
    asking.value = true
    return false
  }
  say()
  return true
})

const outcome = computed(() => {
  const v = view.value
  if (!v) return 'draw'
  return v.left || v.mine > v.theirs ? 'won' : v.mine < v.theirs ? 'lost' : 'draw'
})
const by = computed(() => Math.abs((view.value?.mine ?? 0) - (view.value?.theirs ?? 0)))
const summary = computed(() => {
  if (view.value?.left) return t('g.tug.left')
  return outcome.value === 'won' ? t('g.tug.ahead', { n: by.value }) : outcome.value === 'lost' ? t('g.tug.behind', { n: by.value }) : t('g.tug.even')
})
const given = computed(() => answers.value.flatMap((a, i) => (questions.value[i] ? [{ q: questions.value[i], right: questions.value[i].right === a }] : [])))
const accuracy = computed(() => (given.value.length ? Math.round((given.value.filter(g => g.right).length / given.value.length) * 100) : 0))
const lobby = computed(() => [
  { mode: 'random', icon: 'i-lucide-swords', tone: 'tone-violet' },
  { mode: 'friend', icon: 'i-lucide-users', tone: 'tone-grass' },
  { mode: 'bot', icon: 'i-lucide-bot', tone: 'tone-sky' }
] as const)
</script>

<template>
  <div class="game flex min-h-dvh flex-col bg-default">
    <main
      class="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      :data-phase="phase"
    >
      <div class="flex h-14 items-center gap-3 sm:h-20">
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="xl"
          class="-ms-3 size-12 justify-center rounded-full"
          :aria-label="t('g.games.close')"
          data-testid="tug-close"
          @click="cross"
        />
        <p class="min-w-0 flex-1 truncate text-lg font-extrabold text-highlighted">
          {{ t('g.games.tug') }}
        </p>
        <span
          v-if="phase === 'match'"
          class="flex items-center gap-1 rounded-full px-3 py-1 text-lg font-extrabold tabular"
          :class="secondsLeft <= 10 ? 'bg-error/10 text-error' : 'bg-elevated text-highlighted'"
          :aria-label="t('g.games.seconds', { n: secondsLeft })"
          data-testid="clock"
        ><UIcon
          name="i-lucide-timer"
          class="size-5"
        />{{ secondsLeft }}</span>
      </div>
      <p
        v-if="lost"
        class="mb-3 rounded-xl bg-error/10 px-4 py-2.5 text-sm font-semibold text-error"
        role="alert"
      >
        {{ t('g.tug.offline') }}
      </p>

      <!-- Whom to play -->
      <template v-if="phase === 'lobby'">
        <section
          class="rounded-3xl px-5 pt-5 pb-6 text-white"
          :style="{ backgroundImage: `linear-gradient(120deg, ${from}, ${to})` }"
        >
          <img
            src="/img/games/pullers.webp"
            alt=""
            class="mx-auto w-full max-w-72"
          >
          <h1 class="mt-3 text-2xl font-extrabold">
            {{ t('g.games.tug') }}
          </h1>
          <p class="mt-1 leading-snug">
            {{ t('g.tug.lead') }}
          </p>
        </section>
        <div class="mt-5 space-y-3">
          <button
            v-for="o in lobby"
            :key="o.mode"
            type="button"
            class="tile flex min-h-17 w-full items-center gap-3.5 px-4 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-primary"
            :class="o.tone"
            :disabled="!!busy"
            :data-testid="`tug-${o.mode}`"
            @click="o.mode === 'friend' ? (friend = true) : start(o.mode)"
          >
            <span class="tone-chip size-11"><UIcon
              :name="busy === o.mode ? 'i-lucide-loader-circle' : o.icon"
              class="size-6"
              :class="busy === o.mode ? 'animate-spin' : ''"
            /></span>
            <span class="min-w-0 flex-1">
              <span class="block truncate font-extrabold text-highlighted">{{ t(`g.tug.${o.mode}`) }}</span>
              <span class="block truncate text-sm text-muted">{{ t(`g.tug.${o.mode}Hint`) }}</span>
            </span>
            <UIcon
              name="i-lucide-chevron-right"
              class="size-6 shrink-0 text-muted"
            />
          </button>
        </div>
      </template>

      <!-- Waiting for someone -->
      <div
        v-else-if="phase === 'searching' || phase === 'hosting'"
        class="flex flex-1 flex-col"
      >
        <div class="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <img
            src="/img/mascot-think.webp"
            alt=""
            class="size-36 object-contain"
          >
          <template v-if="phase === 'searching'">
            <h1 class="text-2xl font-extrabold text-highlighted">
              {{ t('g.tug.searching') }}
            </h1>
            <p class="text-muted tabular">
              {{ t('g.tug.botSoon', { n: Math.ceil((view?.botIn ?? 0) / 1000) }) }}
            </p>
          </template>
          <template v-else-if="view?.code && !view.rival">
            <h1 class="text-xl font-extrabold text-highlighted">
              {{ t('g.tug.tell') }}
            </h1>
            <p
              class="flex gap-2.5"
              :aria-label="view.code.split('').join(' ')"
              data-testid="code"
            >
              <span
                v-for="(d, i) in view.code"
                :key="i"
                class="grid h-18 w-15 place-items-center rounded-2xl border-2 border-violet-200 bg-violet-soft text-4xl font-extrabold text-primary tabular dark:border-violet-500/40"
              >{{ d }}</span>
            </p>
            <p class="flex items-center gap-2 text-muted">
              <UIcon
                name="i-lucide-loader-circle"
                class="size-4.5 animate-spin"
              />{{ t('g.tug.waiting') }}
            </p>
          </template>
          <template v-else>
            <h1 class="text-xl font-extrabold text-highlighted">
              {{ t('g.tug.joined') }}
            </h1>
            <p class="text-muted">
              {{ t('g.tug.away') }}
            </p>
          </template>
        </div>
        <div class="space-y-3">
          <UButton
            v-if="phase === 'searching'"
            :label="t('g.tug.botNow')"
            size="xl"
            block
            :loading="busy === 'bot'"
            data-testid="bot-now"
            @click="press('bot')"
          />
          <UButton
            v-else-if="view?.code && !view.rival"
            :label="t('g.tug.share')"
            icon="i-lucide-send"
            size="xl"
            block
            data-testid="share"
            @click="share"
          />
          <UButton
            :label="t('g.tug.cancel')"
            color="neutral"
            variant="outline"
            size="xl"
            block
            data-testid="cancel"
            @click="giveUp"
          />
        </div>
      </div>

      <!-- The match -->
      <div
        v-else-if="phase === 'ready' || phase === 'match' || phase === 'counting'"
        class="flex flex-1 flex-col gap-4"
      >
        <div class="flex items-start justify-between">
          <ArcadePlayer
            :player="view!.me"
            :name="t('g.tug.you')"
            :score="mine"
            side="left"
          />
          <ArcadePlayer
            :player="view!.rival"
            :name="rivalName"
            :score="theirs"
            side="right"
          />
        </div>
        <ArcadeRope
          :mine="mine"
          :theirs="theirs"
        />
        <div
          v-if="phase === 'match' && question"
          :key="answers.length - (done ? 1 : 0)"
          class="game-in flex flex-1 flex-col"
        >
          <ArcadePick
            :item="question"
            :done="done"
            @move="answer"
          />
        </div>
        <div
          v-else
          class="flex flex-1 flex-col items-center justify-center gap-3 text-center"
          aria-live="polite"
        >
          <template v-if="phase === 'ready'">
            <p class="text-xl font-extrabold text-highlighted">
              {{ t('g.tug.ready') }}
            </p>
            <p
              :key="count"
              class="animate-pop text-8xl leading-none font-extrabold text-primary tabular"
            >
              {{ count }}
            </p>
          </template>
          <template v-else>
            <UIcon
              name="i-lucide-loader-circle"
              class="size-9 animate-spin text-primary"
            />
            <p class="text-muted">
              {{ t('g.tug.counting') }}
            </p>
          </template>
        </div>
      </div>

      <!-- After it -->
      <div
        v-else-if="phase === 'over' && view"
        class="flex flex-1 flex-col gap-5"
        :data-outcome="outcome"
      >
        <div class="flex flex-col items-center gap-2 text-center">
          <img
            :src="outcome === 'won' ? '/img/games/results.webp' : outcome === 'lost' ? '/img/game/mascot-oops.webp' : '/img/mascot-cheer.webp'"
            alt=""
            class="size-28 object-contain"
          >
          <h1 class="text-3xl font-extrabold text-highlighted">
            {{ t(`g.tug.${outcome}`) }}
          </h1>
          <p class="text-toned">
            {{ summary }}
          </p>
        </div>
        <div class="flex items-center justify-center gap-5">
          <ArcadePlayer
            :player="view.me"
            :name="t('g.tug.you')"
            side="left"
          />
          <p class="text-4xl font-extrabold text-highlighted tabular">
            {{ view.mine }} : {{ view.theirs }}
          </p>
          <ArcadePlayer
            :player="view.rival"
            :name="rivalName"
            side="right"
          />
        </div>
        <dl class="grid grid-cols-3 gap-2 text-center">
          <div class="rounded-2xl bg-elevated px-2 py-3">
            <dt class="truncate text-sm text-muted">
              XP
            </dt>
            <dd class="text-xl font-extrabold text-highlighted tabular">
              +{{ view.paid?.xp ?? 0 }}
            </dd>
          </div>
          <div class="rounded-2xl bg-elevated px-2 py-3">
            <dt class="truncate text-sm text-muted">
              {{ t('g.tug.accuracy') }}
            </dt>
            <dd class="text-xl font-extrabold text-highlighted tabular">
              {{ accuracy }}%
            </dd>
          </div>
          <div class="rounded-2xl bg-elevated px-2 py-3">
            <dt class="truncate text-sm text-muted">
              {{ t('g.tug.mistakes') }}
            </dt>
            <dd class="text-xl font-extrabold text-highlighted tabular">
              {{ given.filter(g => !g.right).length }}
            </dd>
          </div>
        </dl>
        <p
          v-if="view.paid?.capped"
          class="text-center text-sm text-muted"
        >
          {{ t('g.games.capped') }}
        </p>
        <details
          v-if="given.length"
          class="group rounded-2xl border-2 border-accented"
        >
          <summary class="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-bold text-highlighted">
            {{ t('g.tug.review') }}<UIcon
              name="i-lucide-chevron-down"
              class="size-5 text-muted transition-transform group-open:rotate-180"
            />
          </summary>
          <ul class="divide-y divide-default border-t border-default">
            <li
              v-for="(g, i) in given"
              :key="i"
              class="flex items-center gap-3 px-4 py-2.5"
            >
              <UIcon
                :name="g.right ? 'i-lucide-circle-check' : 'i-lucide-circle-x'"
                class="size-5 shrink-0"
                :class="g.right ? 'text-jade-600' : 'text-error'"
              />
              <span class="min-w-0 flex-1 truncate font-semibold text-highlighted">{{ g.q.show }}</span>
              <span class="max-w-1/2 truncate text-toned">{{ g.q.options[g.q.right]!.label }}</span>
            </li>
          </ul>
        </details>
        <div class="mt-auto space-y-3">
          <p
            v-if="view.rematch !== 'none'"
            class="text-center font-semibold"
            :class="view.rematch === 'asked' ? 'text-primary' : 'text-muted'"
            role="status"
            data-testid="rematch-state"
          >
            {{ t(`g.tug.${view.rematch === 'waiting' ? 'asking' : view.rematch}`) }}
          </p>
          <UButton
            v-if="view.rematch !== 'declined'"
            :label="t('g.tug.rematch')"
            icon="i-lucide-rotate-ccw"
            size="xl"
            block
            :disabled="view.rematch === 'waiting'"
            :loading="busy === 'rematch'"
            data-testid="rematch"
            @click="press('rematch')"
          />
          <UButton
            :label="t('g.tug.newRival')"
            :variant="view.rematch === 'declined' ? 'solid' : 'outline'"
            :color="view.rematch === 'declined' ? 'primary' : 'neutral'"
            size="xl"
            block
            data-testid="new-rival"
            @click="say(); start('random')"
          />
          <UButton
            :label="t('g.games.close')"
            color="neutral"
            variant="ghost"
            size="xl"
            block
            data-testid="tug-done"
            @click="giveUp"
          />
        </div>
      </div>
      <div
        v-else
        class="grid flex-1 place-items-center"
      >
        <UIcon
          name="i-lucide-loader-circle"
          class="size-9 animate-spin text-primary"
        />
      </div>
    </main>

    <BottomSheet
      v-model:open="friend"
      :title="t('g.tug.friend')"
    >
      <button
        type="button"
        class="tile tone-violet flex min-h-16 w-full items-center gap-3.5 px-4 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-primary"
        :disabled="!!busy"
        data-testid="create-room"
        @click="start('friend')"
      >
        <span class="tone-chip size-11"><UIcon
          name="i-lucide-plus"
          class="size-6"
        /></span>
        <span class="min-w-0 flex-1">
          <span class="block truncate font-extrabold text-highlighted">{{ t('g.tug.create') }}</span>
          <span class="block truncate text-sm text-muted">{{ t('g.tug.createHint') }}</span>
        </span>
      </button>
      <form
        class="space-y-3 rounded-2xl border-2 border-accented p-4"
        @submit.prevent="code.length === 4 && start('join')"
      >
        <div>
          <p class="font-extrabold text-highlighted">
            {{ t('g.tug.joinGame') }}
          </p>
          <p class="text-sm text-muted">
            {{ t('g.tug.joinHint') }}
          </p>
        </div>
        <div class="flex gap-3">
          <UInput
            v-model="code"
            inputmode="numeric"
            autocomplete="off"
            maxlength="4"
            size="xl"
            class="min-w-0 flex-1"
            :ui="{ base: 'text-center text-2xl font-extrabold tracking-[0.4em] tabular' }"
            :aria-label="t('g.tug.codeLabel')"
            :color="wrongCode ? 'error' : undefined"
            :highlight="wrongCode"
            data-testid="join-code"
          />
          <UButton
            type="submit"
            :label="t('g.tug.join')"
            size="xl"
            :disabled="code.length !== 4"
            :loading="busy === 'join'"
            data-testid="join"
          />
        </div>
        <p
          v-if="wrongCode"
          class="text-sm font-semibold text-error"
          role="alert"
        >
          {{ t('g.tug.noRoom') }}
        </p>
      </form>
    </BottomSheet>

    <BottomSheet
      v-model:open="asking"
      :title="t('g.tug.leave')"
      title-hidden
    >
      <div class="flex flex-col items-center gap-2 text-center">
        <img
          src="/img/mascot-think.webp"
          alt=""
          class="size-25 object-contain"
        >
        <p class="text-xl font-extrabold text-highlighted">
          {{ t('g.tug.leave') }}
        </p>
        <p class="text-muted">
          {{ t('g.tug.leaveSub') }}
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
        data-testid="tug-quit"
        @click="leave"
      />
    </BottomSheet>
  </div>
</template>
