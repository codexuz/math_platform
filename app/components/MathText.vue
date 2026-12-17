<script setup lang="ts">
/** Text with $…$ and $$…$$ formulas, rendered with KaTeX (see shared/utils/math-text). */
const props = defineProps<{ text: string, inline?: boolean }>()
const html = computed(() => renderMathText(props.text ?? ''))
</script>

<template>
  <span
    v-if="inline"
    class="leading-relaxed"
    v-html="html"
  />
  <div
    v-else
    class="leading-relaxed"
    v-html="html"
  />
</template>
