<script setup lang="ts">
/** A player of a tug-of-war match: the animal (or a bot), the name and the score. */
defineProps<{ player: TugPlayer | null, name: string, score?: number, side: 'left' | 'right' }>()
</script>

<template>
  <div class="flex w-28 min-w-0 flex-col items-center gap-1 text-center">
    <span
      class="grid size-14 place-items-center rounded-full border-3 text-3xl leading-none"
      :class="side === 'left' ? 'border-violet-500 bg-violet-soft' : 'border-blue-500 bg-blue-50 dark:bg-blue-500/15'"
      aria-hidden="true"
    >
      <UIcon
        v-if="player?.bot"
        name="i-lucide-bot"
        class="size-7 text-blue-600 dark:text-blue-300"
      />
      <template v-else-if="player?.avatar">{{ player.avatar }}</template>
      <UIcon
        v-else
        :name="player ? 'i-lucide-user-round' : 'i-lucide-circle-help'"
        class="size-7"
        :class="side === 'left' ? 'text-primary' : 'text-blue-600 dark:text-blue-300'"
      />
    </span>
    <span class="w-full truncate text-sm font-bold text-highlighted">{{ name }}</span>
    <span
      v-if="score !== undefined"
      class="text-3xl leading-none font-extrabold tabular"
      :class="side === 'left' ? 'text-primary' : 'text-blue-600 dark:text-blue-300'"
      :data-testid="side === 'left' ? 'mine' : 'theirs'"
    >{{ score }}</span>
  </div>
</template>
