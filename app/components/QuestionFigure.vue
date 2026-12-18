<script setup lang="ts">
/**
 * A question's picture: inline SVG drawn by our generators, or an uploaded image. Shared by the
 * test runner and the contest screen.
 */
const props = defineProps<{ figure: string }>()
const isSvg = computed(() => props.figure.trimStart().startsWith('<svg'))
</script>

<template>
  <div class="q-figure-wrap overflow-x-auto py-1">
    <!-- Figures come from the question bank (drawn by our generators or uploaded by admins). -->
    <div
      v-if="isSvg"
      class="[&_svg]:h-auto [&_svg]:w-full"
      v-html="figure"
    />
    <img
      v-else
      :src="figure"
      alt=""
      class="max-h-80 rounded-lg"
    >
  </div>
</template>
