<script setup lang="ts">
defineProps<{ title: string, subtitle?: string, eyebrow?: string, invert?: boolean }>()
</script>

<template>
  <div class="mx-auto max-w-2xl text-center">
    <p
      v-if="eyebrow"
      class="mb-3 text-sm font-extrabold uppercase tracking-wider"
      :class="invert ? 'text-sun-300' : 'text-dodger-600'"
    >
      {{ eyebrow }}
    </p>
    <h2
      class="display text-3xl sm:text-5xl"
      :class="invert ? 'text-white' : 'text-ink'"
    >
      {{ title }}
    </h2>
    <p
      v-if="subtitle"
      class="mt-4 text-base sm:text-lg"
      :class="invert ? 'text-white/80' : 'text-slate-600'"
    >
      {{ subtitle }}
    </p>
  </div>
</template>
