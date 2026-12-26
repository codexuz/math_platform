<script setup lang="ts">
/** The games of the course that is open: tug of war across the top, then the rounds, each with the learner's best. */
import { ARCADE_LOOK } from '#shared/look'

defineProps<{ view: ArcadeView }>()
const { t } = useI18n()
const { from, to } = ARCADE_LOOK.tug
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <NuxtLink
      v-if="view.tug"
      to="/app/games/tug"
      class="col-span-2 flex items-center gap-3.5 rounded-2xl px-4 py-3.5 text-white transition-[filter] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      :style="{ backgroundImage: `linear-gradient(110deg, ${from}, ${to})` }"
      data-testid="game-tug"
    >
      <ArcadeTile
        game="tug"
        light
      />
      <span class="min-w-0 flex-1">
        <span class="flex items-center gap-2">
          <span class="truncate text-lg leading-tight font-extrabold">{{ t('g.games.tug') }}</span>
          <span class="flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-rose-700"><span class="size-1.5 rounded-full bg-rose-600" />{{ t('g.tug.live') }}</span>
        </span>
        <span class="mt-0.5 line-clamp-2 text-sm leading-snug">{{ t('g.games.tip.tug') }}</span>
      </span>
      <UIcon
        name="i-lucide-chevron-right"
        class="size-6 shrink-0"
      />
    </NuxtLink>
    <NuxtLink
      v-for="(c, i) in view.games"
      :key="c.game"
      :to="`/app/games/${c.game}`"
      class="tile flex flex-col gap-2 p-3.5 focus-visible:outline-2 focus-visible:outline-primary"
      :class="view.games.length % 2 && i === view.games.length - 1 ? 'col-span-2' : ''"
      :data-testid="`game-${c.game}`"
    >
      <span class="flex items-start justify-between gap-2">
        <ArcadeTile :game="c.game" />
        <span
          v-if="c.best"
          class="flex items-center gap-1 rounded-full bg-violet-soft px-2 py-1 text-sm font-bold text-primary tabular"
          :aria-label="t('g.games.best', { n: c.best })"
        ><UIcon
          name="i-lucide-trophy"
          class="size-3.5"
        />{{ c.best }}</span>
      </span>
      <span class="min-w-0">
        <span class="block truncate font-extrabold text-highlighted">{{ t(`g.games.${c.game}`) }}</span>
        <span class="mt-0.5 line-clamp-2 text-sm leading-snug text-muted">{{ t(`g.games.tip.${c.game}`) }}</span>
      </span>
    </NuxtLink>
  </div>
</template>
