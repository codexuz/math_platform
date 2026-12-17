<script setup lang="ts">
import type { SelectMenuItem } from '@nuxt/ui'
/**
 * Contests (Ziyoly style): today's challenge with its table, quick maths games, a PIN-code room
 * for friends and a random one-on-one duel.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('nav2.contests'), robots: 'noindex' })
const showError = useApiError()

interface Hub {
  daily: {
    day: string
    size: number
    seconds: number
    coins: number
    players: number
    mine: { id: number, finished: boolean, score: number, correct: number, rank: number | null } | null
    top: { rank: number, name: string, score: number, correct: number, me: boolean }[]
  }
  games: { key: GameKey, icon: string, seconds: number, best: number | null, plays: number }[]
  weekPlayers: number
}
const { data } = await useFetch<Hub>('/api/contests', { key: 'contests' })

const busy = ref<string | null>(null)
async function playDaily() {
  const mine = data.value?.daily.mine
  if (mine?.finished) return navigateTo(`/app/contests/play/${mine.id}`)
  busy.value = 'daily'
  try {
    const r = await $fetch<{ id: number }>('/api/contests/daily', { method: 'POST' })
    await navigateTo(`/app/contests/play/${r.id}`)
  } catch (e) {
    showError(e)
  } finally {
    busy.value = null
  }
}

// A PIN room: open one (choose topic, length, time) or join with a PIN.
const { data: topicData } = await useFetch<{ id: number, name: string, topics: { id: number, name: string, count: number }[] }[]>('/api/topics', { query: { lang: locale }, key: 'topics-pick' })
const topicItems = computed<SelectMenuItem[][]>(() => [
  [{ label: t('room.anyTopic'), value: 0 }],
  ...(topicData.value ?? []).map(s => [
    { type: 'label' as const, label: s.name },
    ...s.topics.filter(x => x.count > 0).map(x => ({ label: x.name, value: x.id }))
  ])
])
const createOpen = ref(false)
const setup = reactive({ topicId: 0, size: 10 as typeof ROOM_SIZES[number], seconds: 30 as typeof ROOM_SECONDS[number] })
async function createRoom() {
  busy.value = 'create'
  try {
    const r = await $fetch<{ id: number }>('/api/rooms', { method: 'POST', body: { topicId: setup.topicId || null, size: setup.size, seconds: setup.seconds } })
    await navigateTo(`/app/contests/room/${r.id}`)
  } catch (e) {
    showError(e)
  } finally {
    busy.value = null
  }
}
const pin = ref<number[]>([])
async function joinRoom() {
  const code = pin.value.join('')
  if (code.length !== 6) return
  busy.value = 'join'
  try {
    const r = await $fetch<{ id: number }>('/api/rooms/join', { method: 'POST', body: { pin: code } })
    await navigateTo(`/app/contests/room/${r.id}`)
  } catch (e) {
    showError(e)
  } finally {
    busy.value = null
  }
}
async function findDuel() {
  busy.value = 'duel'
  try {
    const r = await $fetch<{ id: number }>('/api/rooms/duel', { method: 'POST' })
    await navigateTo(`/app/contests/room/${r.id}`)
  } catch (e) {
    showError(e)
  } finally {
    busy.value = null
  }
}
const GAME_COLOR: Record<GameKey, string> = { speed: 'warning', truefalse: 'success', compare: 'info' }
</script>

<template>
  <UDashboardPanel id="contests">
    <template #header>
      <StudentNavbar :title="t('nav2.contests')" />
    </template>

    <template #body>
      <div
        v-if="data"
        class="mx-auto w-full max-w-6xl space-y-8"
      >
        <!-- Today's challenge -->
        <div class="grid gap-4 lg:grid-cols-3 lg:gap-6">
          <UCard
            class="lg:col-span-2"
            :ui="{ root: 'bg-primary ring-0 game:ring-0 text-inverted game:shadow-[0_6px_0_0_var(--ui-color-primary-700)]', body: 'flex h-full flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7' }"
          >
            <div class="flex-1 space-y-3">
              <UBadge
                :label="t('contests.dailyBadge')"
                icon="i-lucide-calendar-days"
                color="neutral"
                variant="solid"
                class="bg-white/20 text-inverted"
              />
              <h2 class="text-2xl font-extrabold sm:text-3xl">
                {{ t('contests.daily') }}
              </h2>
              <p class="max-w-md font-semibold opacity-90">
                {{ t('contests.dailyText', { n: data.daily.size, s: data.daily.seconds }) }}
              </p>
              <div class="flex flex-wrap items-center gap-2 text-sm font-bold">
                <UBadge
                  :label="t('contests.reward', { n: data.daily.coins })"
                  color="warning"
                  variant="solid"
                  size="lg"
                >
                  <template #leading>
                    <img
                      src="/img/game/coin.webp"
                      alt=""
                      class="size-5"
                    >
                  </template>
                </UBadge>
                <UBadge
                  :label="t('contests.playersToday', { n: data.daily.players })"
                  icon="i-lucide-users"
                  color="neutral"
                  variant="solid"
                  size="lg"
                  class="bg-white/20 text-inverted"
                />
              </div>
              <div class="pt-1">
                <UButton
                  :label="data.daily.mine?.finished ? t('contests.dailyResult') : data.daily.mine ? t('contests.continue') : t('contests.dailyStart')"
                  :icon="data.daily.mine?.finished ? 'i-lucide-chart-bar' : 'i-lucide-play'"
                  size="xl"
                  color="neutral"
                  class="bg-white text-primary hover:bg-white/90 game:shadow-[0_4px_0_0_rgb(0_0_0/0.18)]"
                  :loading="busy === 'daily'"
                  data-testid="daily-start"
                  @click="playDaily"
                />
              </div>
            </div>
            <img
              src="/img/game/daily.webp"
              alt=""
              class="hidden size-44 shrink-0 animate-bob sm:block"
            >
          </UCard>

          <UCard :ui="{ body: 'space-y-3' }">
            <template #header>
              <div class="flex items-center justify-between">
                <h3 class="font-extrabold text-highlighted">
                  {{ t('contests.todayTop') }}
                </h3>
                <UBadge
                  v-if="data.daily.mine?.rank"
                  :label="`#${data.daily.mine.rank}`"
                  color="primary"
                  variant="soft"
                />
              </div>
            </template>
            <template v-if="data.daily.top.length">
              <div
                v-for="r in data.daily.top"
                :key="r.rank"
                class="flex items-center gap-3 rounded-xl px-2 py-1.5"
                :class="r.me ? 'bg-primary/10' : ''"
              >
                <UBadge
                  :label="String(r.rank)"
                  :color="r.rank === 1 ? 'warning' : r.rank === 2 ? 'neutral' : r.rank === 3 ? 'error' : 'neutral'"
                  :variant="r.rank <= 3 ? 'solid' : 'soft'"
                  class="w-7 justify-center"
                />
                <span class="flex-1 truncate font-semibold text-highlighted">{{ r.name }}</span>
                <span class="font-extrabold text-primary tabular">{{ r.score }}</span>
              </div>
            </template>
            <UEmpty
              v-else
              icon="i-lucide-trophy"
              :description="t('contests.beFirst')"
              variant="naked"
              size="sm"
            />
          </UCard>
        </div>

        <!-- Play with others -->
        <section class="space-y-4">
          <div>
            <h2 class="text-xl font-extrabold text-highlighted">
              {{ t('contests.withOthers') }}
            </h2>
            <p class="text-sm text-muted">
              {{ t('contests.weekPlayers', { n: data.weekPlayers }) }}
            </p>
          </div>
          <div class="grid gap-4 md:grid-cols-3">
            <UCard :ui="{ body: 'flex h-full flex-col gap-3' }">
              <img
                src="/img/game/duel.webp"
                alt=""
                class="size-24"
              >
              <h3 class="text-lg font-extrabold text-highlighted">
                {{ t('contests.duel') }}
              </h3>
              <p class="flex-1 text-sm text-muted">
                {{ t('contests.duelText') }}
              </p>
              <UButton
                :label="t('contests.findDuel')"
                icon="i-lucide-shuffle"
                color="error"
                size="lg"
                block
                :loading="busy === 'duel'"
                data-testid="find-duel"
                @click="findDuel"
              />
            </UCard>

            <UCard :ui="{ body: 'flex h-full flex-col gap-3' }">
              <img
                src="/img/game/room.webp"
                alt=""
                class="size-24"
              >
              <h3 class="text-lg font-extrabold text-highlighted">
                {{ t('contests.room') }}
              </h3>
              <p class="flex-1 text-sm text-muted">
                {{ t('contests.roomText') }}
              </p>
              <UButton
                :label="t('contests.createRoom')"
                icon="i-lucide-plus"
                size="lg"
                block
                data-testid="create-room"
                @click="createOpen = true"
              />
            </UCard>

            <UCard :ui="{ body: 'flex h-full flex-col gap-3' }">
              <div class="flex size-24 items-center justify-center">
                <UIcon
                  name="i-lucide-key-round"
                  class="size-16 text-secondary-500"
                />
              </div>
              <h3 class="text-lg font-extrabold text-highlighted">
                {{ t('contests.join') }}
              </h3>
              <p class="text-sm text-muted">
                {{ t('contests.joinText') }}
              </p>
              <UPinInput
                v-model="pin"
                :length="6"
                type="number"
                otp
                size="lg"
                class="justify-between"
                :ui="{ base: 'w-full' }"
                data-testid="pin"
                @complete="joinRoom"
              />
              <UButton
                :label="t('contests.joinGo')"
                icon="i-lucide-log-in"
                color="secondary"
                size="lg"
                block
                :disabled="pin.join('').length !== 6"
                :loading="busy === 'join'"
                data-testid="join-room"
                @click="joinRoom"
              />
            </UCard>
          </div>
        </section>

        <!-- Quick games -->
        <section class="space-y-4">
          <div>
            <h2 class="text-xl font-extrabold text-highlighted">
              {{ t('contests.games') }}
            </h2>
            <p class="text-sm text-muted">
              {{ t('contests.gamesText') }}
            </p>
          </div>
          <div class="grid gap-4 sm:grid-cols-3">
            <UPageCard
              v-for="g in data.games"
              :key="g.key"
              :to="`/app/contests/game/${g.key}`"
              :ui="{ container: 'gap-3' }"
              :data-testid="`game-${g.key}`"
            >
              <template #header>
                <img
                  :src="`/img/game/${g.key}.webp`"
                  alt=""
                  class="size-20"
                >
              </template>
              <template #title>
                <span class="text-lg font-extrabold">{{ t(`games.${g.key}.name`) }}</span>
              </template>
              <template #description>
                {{ t(`games.${g.key}.text`) }}
              </template>
              <template #footer>
                <div class="flex items-center justify-between gap-2">
                  <UBadge
                    :label="g.best !== null ? t('games.best', { n: g.best }) : t('games.new')"
                    :color="GAME_COLOR[g.key] as 'warning'"
                    variant="soft"
                    icon="i-lucide-medal"
                  />
                  <UBadge
                    :label="t('games.seconds', { n: g.seconds })"
                    color="neutral"
                    variant="outline"
                    icon="i-lucide-timer"
                  />
                </div>
              </template>
            </UPageCard>
          </div>
        </section>

        <UPageCard
          :title="t('contests.rankingTitle')"
          :description="t('contests.rankingText')"
          orientation="horizontal"
          to="/app/ranking"
          :ui="{ container: 'lg:grid-cols-[1fr_auto] items-center' }"
        >
          <img
            src="/img/game/podium.webp"
            alt=""
            class="size-24 justify-self-end max-lg:hidden"
          >
        </UPageCard>
      </div>

      <UModal
        v-model:open="createOpen"
        :title="t('room.setup')"
        :description="t('room.setupText')"
      >
        <template #body>
          <div class="space-y-5">
            <UFormField :label="t('room.topic')">
              <USelectMenu
                v-model="setup.topicId"
                :items="topicItems"
                value-key="value"
                class="w-full"
                data-testid="room-topic"
              />
            </UFormField>
            <UFormField :label="t('room.size')">
              <URadioGroup
                v-model="setup.size"
                :items="ROOM_SIZES.map(n => ({ label: t('room.questions', { n }), value: n }))"
                orientation="horizontal"
                variant="card"
                :ui="{ fieldset: 'grid grid-cols-3 gap-2' }"
              />
            </UFormField>
            <UFormField :label="t('room.seconds')">
              <URadioGroup
                v-model="setup.seconds"
                :items="ROOM_SECONDS.map(n => ({ label: t('games.seconds', { n }), value: n }))"
                orientation="horizontal"
                variant="card"
                :ui="{ fieldset: 'grid grid-cols-4 gap-2' }"
              />
            </UFormField>
          </div>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              :label="t('common.close')"
              color="neutral"
              variant="outline"
              @click="createOpen = false"
            />
            <UButton
              :label="t('room.open')"
              icon="i-lucide-door-open"
              :loading="busy === 'create'"
              data-testid="room-open"
              @click="createRoom"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
