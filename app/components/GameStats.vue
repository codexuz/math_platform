<script setup lang="ts">
/** Streak (with this week), coins, this week's rank and, on phones, today's tasks: the top-bar chips. */
const { t } = useI18n()
const { data: game } = useGame()
const ready = computed(() => game.value?.quests.filter(q => q.done && !q.claimed).length ?? 0)
const dayLetters = computed(() => t('game.weekLetters').split(','))
const fx = useRewardFx()
/** Coins still flying to the badge are not counted until they land. */
const coins = computed(() => Math.max(0, (game.value?.coins ?? 0) - fx.inflight.coin))
const coinBump = ref(false)
function onCoin() {
  coinBump.value = true
  setTimeout(() => { coinBump.value = false }, 160)
}
</script>

<template>
  <div
    v-if="game"
    class="flex items-center gap-0.5 sm:gap-1"
  >
    <XpGoal />

    <UPopover :content="{ align: 'end' }">
      <!-- The streak pill: solid orange once today counts, as on Makon. -->
      <UButton
        color="neutral"
        variant="ghost"
        :aria-label="t('game.streakTitle', { n: game.streak })"
        class="ms-1 gap-1 rounded-full px-3 text-[0.95rem] font-bold tabular"
        :class="game.activeToday ? 'bg-linear-to-r from-orange-600 to-orange-700 text-white shadow-[0_6px_14px_-6px_var(--color-orange-600)] hover:bg-transparent hover:brightness-105' : 'bg-orange-50 text-orange-700 ring-1 ring-orange-200 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30'"
        data-testid="streak"
      >
        <UIcon
          name="i-lucide-flame"
          class="size-5"
        />
        <span>{{ game.streak }}</span>
      </UButton>
      <template #content>
        <UCard
          class="w-72"
          :ui="{ body: 'space-y-4' }"
        >
          <div class="flex items-center gap-3">
            <img
              src="/img/game/mascot-fire.webp"
              alt=""
              class="size-16"
            >
            <div>
              <p class="text-lg font-bold text-highlighted">
                {{ t('game.streakTitle', { n: game.streak }) }}
              </p>
              <p class="text-sm text-muted">
                {{ game.activeToday ? t('game.streakDone') : t('game.streakTodo') }}
              </p>
            </div>
          </div>
          <div class="grid grid-cols-7 gap-1 text-center">
            <div
              v-for="(d, i) in game.week"
              :key="d.day"
              class="flex flex-col items-center gap-1"
            >
              <span
                class="text-xs font-bold"
                :class="d.today ? 'text-flame' : 'text-muted'"
              >{{ dayLetters[i] }}</span>
              <UAvatar
                :icon="d.active ? 'i-lucide-check' : undefined"
                size="sm"
                :ui="{ root: d.active ? 'bg-flame' : d.today ? 'ring-2 ring-flame bg-default' : 'bg-elevated', icon: 'text-white size-4' }"
              />
            </div>
          </div>
          <UButton
            :label="t('game.freezes', { n: game.freezes })"
            icon="i-lucide-snowflake"
            color="info"
            variant="soft"
            block
            to="/app/shop"
          />
        </UCard>
      </template>
    </UPopover>

    <UTooltip :text="t('game.coinsTip')">
      <UButton
        color="neutral"
        variant="ghost"
        to="/app/shop"
        class="gap-1 px-2 text-base font-bold text-amber-700 tabular transition-transform duration-150 dark:text-amber-400"
        :class="coinBump ? 'scale-115' : ''"
        :aria-label="t('game.coins', { n: game.coins })"
        data-testid="coins"
        data-coin-target
        @fx:land="onCoin"
      >
        <img
          src="/img/game/coin.webp"
          alt=""
          class="size-6"
        >
        {{ coins }}
      </UButton>
    </UTooltip>

    <UTooltip :text="game.rank.rank ? t('game.rankTip', { n: game.rank.rank }) : t('game.rankNone')">
      <UButton
        color="neutral"
        variant="ghost"
        to="/app/ranking"
        icon="i-lucide-trophy"
        class="gap-1 px-2 text-base font-bold tabular max-sm:hidden"
        :ui="{ leadingIcon: 'size-5 text-amber-500' }"
        :aria-label="t('nav2.ranking')"
        data-testid="rank"
      >
        {{ game.rank.rank ? `#${game.rank.rank}` : '—' }}
      </UButton>
    </UTooltip>

    <UChip
      :show="ready > 0"
      :text="ready"
      size="3xl"
      color="error"
      class="xl:hidden"
    >
      <UButton
        icon="i-lucide-list-checks"
        color="neutral"
        variant="ghost"
        to="/app/quests"
        :aria-label="t('nav2.quests')"
        class="px-2"
        :ui="{ leadingIcon: 'size-6 text-secondary-500' }"
      />
    </UChip>
  </div>
</template>
