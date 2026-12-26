<script setup lang="ts">
/**
 * A drawn flag: of a language (`code`), or of a country (`country`). A hairline edge keeps white
 * stripes visible on white surfaces. Decorative: the name sits next to it.
 */
const props = withDefaults(defineProps<{ code?: string, country?: string, size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' }>(), { code: undefined, country: undefined, size: 'md' })
const flag = computed(() => props.country ?? languageOf(props.code ?? '').flag)
const box = computed(() => ({ 'sm': 'h-3 w-[1.125rem] rounded-[3px]', 'md': 'h-3.5 w-[1.3125rem] rounded-[3px]', 'lg': 'h-5 w-[1.875rem] rounded-sm', 'xl': 'h-6 w-9 rounded-[5px]', '2xl': 'h-8 w-12 rounded-md' })[props.size])
</script>

<template>
  <span
    class="relative inline-block shrink-0 overflow-hidden align-middle after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-black/15 after:ring-inset dark:after:ring-white/20"
    :class="box"
    aria-hidden="true"
  >
    <img
      v-if="flag"
      :src="`/flags/${flag}.svg`"
      alt=""
      class="size-full object-cover"
    >
  </span>
</template>
