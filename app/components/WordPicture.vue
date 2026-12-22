<script setup lang="ts">
/** A word's picture: the uploaded one, or its emoji where there is none. The class gives the size: "size-10 text-3xl". */
defineProps<{ image?: string | null, emoji?: string | null }>()
</script>

<template>
  <img
    v-if="image"
    :src="image"
    alt=""
    loading="lazy"
    draggable="false"
    class="shrink-0 rounded-lg object-cover"
  >
  <span
    v-else-if="emoji"
    class="grid shrink-0 place-items-center leading-none"
    aria-hidden="true"
  >{{ emoji }}</span>
</template>
