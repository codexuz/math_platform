<script setup lang="ts">
/** Böta with a word to the learner. */
withDefaults(defineProps<{ text: string, pose?: string }>(), { pose: '/img/mascot.webp' })
</script>

<template>
  <div
    class="flex items-center gap-4"
    data-testid="says"
  >
    <img
      :src="pose"
      alt=""
      class="h-24 w-20 shrink-0 object-contain"
    >
    <p class="relative flex-1 rounded-2xl border-2 border-accented bg-default px-4 py-3 font-bold text-highlighted before:absolute before:top-1/2 before:-start-[9px] before:size-4 before:-translate-y-1/2 before:rotate-45 before:border-b-2 before:border-s-2 before:border-accented before:bg-default">
      {{ text }}
    </p>
  </div>
</template>
