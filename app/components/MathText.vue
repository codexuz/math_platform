<script setup lang="ts">
/** Text with $…$ and $$…$$ formulas, rendered on the server with KaTeX (see shared/utils/math-text). */
const props = defineProps<{ text: string, tag?: 'span' | 'div' }>()
const html = computed(() => renderMathText(props.text))
</script>

<template>
  <span
    v-if="tag === 'span'"
    class="leading-relaxed [&_.katex]:text-[1.08em]"
    v-html="html"
  />
  <div
    v-else
    class="leading-relaxed [&_.katex]:text-[1.08em]"
    v-html="html"
  />
</template>
