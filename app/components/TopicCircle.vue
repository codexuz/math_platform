<script setup lang="ts">
/** The round mark in front of a topic row: its number, a check once done, a lock when closed. */
defineProps<{ n: number, state: 'idle' | 'done' | 'locked', busy?: boolean }>()
</script>

<template>
  <span
    class="grid size-10 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold tabular"
    :class="state === 'done' ? 'border-success bg-success text-inverted' : state === 'locked' ? 'border-warning/40 bg-warning/10 text-warning' : 'border-accented bg-default text-toned'"
  >
    <UIcon
      v-if="busy"
      name="i-lucide-loader-circle"
      class="size-5 animate-spin"
    />
    <UIcon
      v-else-if="state === 'done'"
      name="i-lucide-check"
      class="size-5 stroke-3"
    />
    <UIcon
      v-else-if="state === 'locked'"
      name="i-lucide-lock"
      class="size-4"
    />
    <template v-else>{{ n }}</template>
  </span>
</template>
