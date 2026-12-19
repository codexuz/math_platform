<script setup lang="ts">
/**
 * A course's round mark, like the numbered grade circles on Ziyoly's Learn page: the book's part
 * number ("Yosh iqtidor · 3-qism" → 3) or first letter on a bright colour, or its cover if it has one.
 */
const props = withDefaults(defineProps<{ title: string, cover?: string | null, index?: number, size?: 'sm' | 'md' }>(), { cover: null, index: 0, size: 'md' })
// Fixed order, so a course keeps its colour while the list stays the same.
const TONES = [
  'bg-emerald-500 ring-emerald-500/20',
  'bg-sky-500 ring-sky-500/20',
  'bg-violet-500 ring-violet-500/20',
  'bg-amber-400 ring-amber-400/25',
  'bg-lime-500 ring-lime-500/20',
  'bg-rose-500 ring-rose-500/20',
  'bg-orange-500 ring-orange-500/20',
  'bg-pink-400 ring-pink-400/25'
]
const mark = computed(() => props.title.match(/(\d+)\s*-?\s*(?:qism|часть|part|кисм)/i)?.[1] ?? props.title.match(/\d+/)?.[0] ?? props.title.trim().charAt(0).toUpperCase())
</script>

<template>
  <span
    class="grid shrink-0 place-items-center overflow-hidden rounded-full font-extrabold text-white ring-4"
    :class="[TONES[index % TONES.length], size === 'sm' ? 'size-9 text-base' : 'size-12 text-xl']"
    aria-hidden="true"
  >
    <img
      v-if="cover"
      :src="cover"
      alt=""
      class="size-full object-cover"
    >
    <template v-else>{{ mark }}</template>
  </span>
</template>
