<script setup lang="ts">
/** What a card shows: a picture, a word with its reading, a number, or an expression. */
withDefaults(defineProps<{ face: Face, size?: 'sm' | 'md' | 'lg', fill?: string | null }>(), { size: 'md', fill: null })
const TEXT = { sm: 'text-base', md: 'text-xl', lg: 'text-3xl' } as const
const EMOJI = { sm: 'text-2xl', md: 'text-3xl', lg: 'text-5xl' } as const
const PICTURES = { sm: 'size-13', md: 'size-20', lg: 'size-32' } as const
</script>

<template>
  <span class="flex min-w-0 flex-col items-center justify-center text-center text-highlighted">
    <WordPicture
      v-if="face.image"
      :image="face.image"
      class="my-1 rounded-xl"
      :class="PICTURES[size]"
    />
    <span
      v-else-if="face.emoji"
      class="leading-tight"
      :class="EMOJI[size]"
      aria-hidden="true"
    >{{ face.emoji }}</span>
    <GameLabel
      v-if="face.label"
      class="max-w-full font-bold leading-snug"
      :class="size === 'lg' && face.label.length > 28 ? 'text-xl' : TEXT[size]"
      :label="face.label"
      :fill="fill"
    />
    <span
      v-if="face.sub"
      class="font-normal text-muted"
      :class="size === 'lg' ? 'mt-1 text-lg' : 'text-sm'"
    >{{ face.sub }}</span>
  </span>
</template>
