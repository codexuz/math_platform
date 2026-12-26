<script setup lang="ts">
/** The picture of a course: a drawn flag for a language, an emoji for anything else. Each size keeps one width, so names line up. */
const props = withDefaults(defineProps<{ emoji: string, size?: 'lg' | 'xl' | '2xl' }>(), { size: 'xl' })
const country = computed(() => flagOf(props.emoji))
const text = computed(() => ({ 'lg': 'w-[1.875rem] text-2xl', 'xl': 'w-9 text-3xl', '2xl': 'w-12 text-4xl' })[props.size])
</script>

<template>
  <FlagIcon
    v-if="country"
    :country="country"
    :size="size"
  />
  <span
    v-else
    class="inline-block shrink-0 text-center leading-none"
    :class="text"
    aria-hidden="true"
  >{{ emoji }}</span>
</template>
