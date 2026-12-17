<script setup lang="ts">
/**
 * A contest room: the PIN lobby (or the search for a duel opponent), then the live table while
 * everyone plays, and the podium at the end. Refreshed every two seconds.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
const route = useRoute()
const id = Number(route.params.id)
const showError = useApiError()
const sfx = useSfx()
useSeoMeta({ title: () => t('nav2.contests'), robots: 'noindex' })

interface Player { key: string, name: string, score: number, correct: number, answered: number, finished: boolean, me: boolean, bot: boolean }
interface RoomView { id: number, kind: 'pin' | 'duel', pin: string | null, status: 'lobby' | 'live' | 'done', host: boolean, size: number, perQuestion: number, waitMs: number, playId: number, myFinished: boolean, coins: number, players: Player[] }

const { data: room, refresh, error } = await useFetch<RoomView>(`/api/rooms/${id}`)
if (error.value) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })

let poll: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  poll = setInterval(() => {
    if (room.value?.status !== 'done') refresh()
  }, 2000)
})
onBeforeUnmount(() => clearInterval(poll))

// Into the game as soon as the room goes live (after a short "VS" moment for duels).
const going = ref(false)
watch(() => [room.value?.status, room.value?.myFinished] as const, ([status, finished]) => {
  if (status === 'live' && !finished && !going.value) {
    going.value = true
    sfx.play('combo')
    setTimeout(() => navigateTo(`/app/contests/play/${room.value!.playId}`), room.value?.kind === 'duel' ? 2500 : 1200)
  }
  if (status === 'done') {
    sfx.play('finish')
    if (room.value?.players[0]?.me) celebrate()
    refreshNuxtData('game')
  }
}, { immediate: true })

const starting = ref(false)
async function start() {
  starting.value = true
  try {
    await $fetch(`/api/rooms/${id}/start`, { method: 'POST' })
    await refresh()
  } catch (e) {
    showError(e)
  } finally {
    starting.value = false
  }
}
const toast = useToast()
async function copyPin() {
  if (!room.value?.pin) return
  try {
    await navigator.clipboard.writeText(room.value.pin)
    toast.add({ title: t('room.copied'), icon: 'i-lucide-copy-check', color: 'success' })
  } catch {
    // Clipboard blocked: the PIN is on screen anyway.
  }
}
const finding = ref(false)
async function again() {
  finding.value = true
  try {
    const r = await $fetch<{ id: number }>('/api/rooms/duel', { method: 'POST' })
    await navigateTo(`/app/contests/room/${r.id}`)
  } catch (e) {
    showError(e)
  } finally {
    finding.value = false
  }
}

const waitLeft = ref(0)
let waitTimer: ReturnType<typeof setInterval> | undefined
watch(() => room.value?.waitMs, (ms) => {
  clearInterval(waitTimer)
  if (!ms) return
  const end = Date.now() + ms
  waitLeft.value = Math.ceil(ms / 1000)
  waitTimer = setInterval(() => {
    waitLeft.value = Math.max(0, Math.ceil((end - Date.now()) / 1000))
  }, 250)
}, { immediate: true })
onBeforeUnmount(() => clearInterval(waitTimer))

const me = computed(() => room.value?.players.find(p => p.me))
const rival = computed(() => room.value?.players.find(p => !p.me))
const podium = computed(() => {
  const p = room.value?.players ?? []
  return [p[1], p[0], p[2]].filter(Boolean) as Player[]
})
const won = computed(() => room.value?.status === 'done' && room.value.players[0]?.me && (room.value.players[0]?.score ?? 0) > (room.value.players[1]?.score ?? -1))
const PODIUM_H = ['h-24', 'h-32', 'h-16']
const PODIUM_C = ['bg-elevated', 'bg-warning', 'bg-error/80']
</script>

<template>
  <UDashboardPanel id="room">
    <template #header>
      <StudentNavbar :title="room?.kind === 'duel' ? t('contests.duel') : t('contests.room')" />
    </template>

    <template #body>
      <div
        v-if="room"
        class="mx-auto w-full max-w-3xl space-y-6"
      >
        <!-- Duel: looking for an opponent -->
        <UCard
          v-if="room.kind === 'duel' && room.status === 'lobby'"
          :ui="{ body: 'flex flex-col items-center gap-5 py-10 text-center' }"
          data-testid="duel-search"
        >
          <img
            src="/img/game/duel.webp"
            alt=""
            class="size-36 animate-bob"
          >
          <h2 class="text-2xl font-extrabold text-highlighted">
            {{ t('room.searching') }}
          </h2>
          <p class="text-muted">
            {{ t('room.searchingText', { n: waitLeft }) }}
          </p>
          <UProgress
            animation="carousel"
            class="max-w-xs"
          />
          <UButton
            :label="t('room.cancel')"
            color="neutral"
            variant="outline"
            to="/app/contests"
          />
        </UCard>

        <!-- PIN lobby -->
        <template v-else-if="room.status === 'lobby'">
          <UCard
            :ui="{ root: 'bg-primary ring-0 game:ring-0 text-inverted game:shadow-[0_6px_0_0_var(--ui-color-primary-700)]', body: 'flex flex-col items-center gap-3 py-8 text-center' }"
          >
            <p class="font-bold opacity-90">
              {{ t('room.pin') }}
            </p>
            <UButton
              :label="room.pin ?? ''"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-copy"
              class="text-5xl font-black tracking-[0.2em] text-inverted tabular hover:bg-white/10 sm:text-6xl"
              :ui="{ trailingIcon: 'size-6' }"
              data-testid="room-pin"
              @click="copyPin"
            />
            <p class="max-w-sm text-sm opacity-90">
              {{ t('room.share') }}
            </p>
            <div class="flex flex-wrap justify-center gap-2 pt-1">
              <UBadge
                :label="t('room.questions', { n: room.size })"
                icon="i-lucide-list-ordered"
                color="neutral"
                variant="solid"
                class="bg-white/20 text-inverted"
              />
              <UBadge
                :label="t('games.seconds', { n: room.perQuestion })"
                icon="i-lucide-timer"
                color="neutral"
                variant="solid"
                class="bg-white/20 text-inverted"
              />
            </div>
          </UCard>

          <UCard>
            <template #header>
              <div class="flex items-center justify-between">
                <h3 class="font-extrabold text-highlighted">
                  {{ t('room.players', { n: room.players.length }) }}
                </h3>
                <UIcon
                  name="i-lucide-loader-circle"
                  class="size-5 animate-spin text-dimmed"
                />
              </div>
            </template>
            <div class="flex flex-wrap gap-2">
              <UBadge
                v-for="p in room.players"
                :key="p.key"
                :label="p.name"
                :color="p.me ? 'primary' : 'neutral'"
                variant="soft"
                size="xl"
                class="animate-pop"
              >
                <template #leading>
                  <UAvatar
                    :alt="p.name"
                    size="2xs"
                  />
                </template>
              </UBadge>
            </div>
          </UCard>

          <UButton
            v-if="room.host"
            :label="t('room.start')"
            icon="i-lucide-play"
            size="xl"
            block
            :loading="starting"
            data-testid="room-start"
            @click="start"
          />
          <UAlert
            v-else
            icon="i-lucide-hourglass"
            color="neutral"
            variant="subtle"
            :title="t('room.waitHost')"
          />
        </template>

        <!-- Live: into the game, or waiting for the others -->
        <template v-else-if="room.status === 'live'">
          <UCard
            v-if="!room.myFinished"
            :ui="{ body: 'flex flex-col items-center gap-5 py-10 text-center' }"
            data-testid="room-go"
          >
            <div
              v-if="room.kind === 'duel'"
              class="flex w-full items-start justify-center gap-4 sm:gap-8"
            >
              <div class="flex flex-col items-center gap-2">
                <UAvatar
                  :alt="me?.name"
                  size="3xl"
                  :ui="{ root: 'bg-primary/15', fallback: 'font-extrabold text-primary' }"
                />
                <span class="font-extrabold text-highlighted">{{ me?.name }}</span>
              </div>
              <span class="animate-pop self-center pb-6 text-4xl font-black text-error">VS</span>
              <div class="flex flex-col items-center gap-2">
                <UAvatar
                  :alt="rival?.name"
                  :icon="rival?.bot ? 'i-lucide-bot' : undefined"
                  size="3xl"
                  :ui="{ root: 'bg-error/15', fallback: 'font-extrabold text-error', icon: 'text-error' }"
                />
                <span class="font-extrabold text-highlighted">{{ rival?.name }}</span>
                <UBadge
                  v-if="rival?.bot"
                  :label="t('room.bot')"
                  color="neutral"
                  variant="soft"
                />
              </div>
            </div>
            <h2
              v-else
              class="text-3xl font-extrabold text-highlighted"
            >
              {{ t('room.ready') }}
            </h2>
            <UButton
              :label="t('room.go')"
              icon="i-lucide-play"
              size="xl"
              :to="`/app/contests/play/${room.playId}`"
            />
          </UCard>
          <UAlert
            v-else
            icon="i-lucide-hourglass"
            color="primary"
            variant="soft"
            :title="t('room.waitOthers')"
          />
        </template>

        <!-- Done: the podium -->
        <template v-else>
          <UCard :ui="{ body: 'flex flex-col items-center gap-4 py-8 text-center' }">
            <img
              :src="won ? '/img/game/mascot-trophy.webp' : '/img/game/podium.webp'"
              alt=""
              class="size-32 animate-pop"
            >
            <h2 class="text-2xl font-extrabold text-highlighted">
              {{ room.kind === 'duel' ? (won ? t('room.youWon') : t('room.goodTry')) : t('room.finished') }}
            </h2>
            <UBadge
              v-if="room.coins"
              :label="t('play.coins', { n: room.coins })"
              color="warning"
              variant="soft"
              size="xl"
            >
              <template #leading>
                <img
                  src="/img/game/coin.webp"
                  alt=""
                  class="size-5"
                >
              </template>
            </UBadge>
            <div
              v-if="room.kind === 'pin' && podium.length > 1"
              class="flex w-full max-w-md items-end justify-center gap-2 pt-2"
            >
              <div
                v-for="(p, i) in podium"
                :key="p.key"
                class="flex flex-1 flex-col items-center gap-2"
              >
                <UAvatar
                  :alt="p.name"
                  size="lg"
                />
                <span class="w-full truncate text-sm font-bold text-highlighted">{{ p.name }}</span>
                <div
                  class="flex w-full items-start justify-center rounded-t-xl pt-2 text-xl font-black text-inverted"
                  :class="[PODIUM_H[i], PODIUM_C[i], i === 0 ? 'text-muted' : '']"
                >
                  {{ i === 1 ? 1 : i === 0 ? 2 : 3 }}
                </div>
              </div>
            </div>
          </UCard>
        </template>

        <!-- The table (live and at the end) -->
        <UCard
          v-if="room.status !== 'lobby'"
          :ui="{ body: 'p-0 sm:p-0 divide-y divide-default' }"
          data-testid="room-table"
        >
          <div
            v-for="(p, i) in room.players"
            :key="p.key"
            class="flex items-center gap-3 px-4 py-3"
            :class="p.me ? 'bg-primary/10' : ''"
          >
            <UBadge
              :label="String(i + 1)"
              :color="i === 0 ? 'warning' : 'neutral'"
              :variant="i === 0 ? 'solid' : 'soft'"
              class="w-7 justify-center"
            />
            <UAvatar
              :alt="p.name"
              :icon="p.bot ? 'i-lucide-bot' : undefined"
              size="sm"
            />
            <div class="min-w-0 flex-1">
              <p class="truncate font-bold text-highlighted">
                {{ p.name }}
                <span
                  v-if="p.me"
                  class="text-sm font-semibold text-primary"
                >· {{ t('room.you') }}</span>
              </p>
              <UProgress
                :model-value="p.answered"
                :max="room.size"
                size="xs"
                :color="p.finished ? 'success' : 'primary'"
              />
            </div>
            <div class="text-right">
              <p class="font-extrabold text-highlighted tabular">
                {{ p.score }}
              </p>
              <p class="text-xs text-muted tabular">
                {{ p.correct }}/{{ room.size }}
              </p>
            </div>
          </div>
        </UCard>

        <div
          v-if="room.status === 'done'"
          class="flex flex-col gap-2 sm:flex-row"
        >
          <UButton
            v-if="room.kind === 'duel'"
            :label="t('room.again')"
            icon="i-lucide-shuffle"
            size="xl"
            block
            :loading="finding"
            @click="again"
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
      </div>
    </template>
  </UDashboardPanel>
</template>
