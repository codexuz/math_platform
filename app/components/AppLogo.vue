<script setup lang="ts">
/** The wordmark: Böta's head and the name. `to=""` renders it without a link (inside a header link or during an exam). */
/** `onBrand`: white, for the violet sidebar. */
withDefaults(defineProps<{ compact?: boolean, to?: string, onBrand?: boolean }>(), { compact: false, to: '/', onBrand: false })
const name = useRuntimeConfig().public.siteName as string
const ULink = resolveComponent('ULink')
</script>

<template>
  <component
    :is="to ? ULink : 'span'"
    :to="to || undefined"
    class="inline-flex items-center gap-2 text-xl font-bold tracking-tight"
    :class="onBrand ? 'text-white' : 'text-highlighted'"
    :aria-label="to ? name : undefined"
  >
    <span
      class="flex size-9 shrink-0 items-center justify-center rounded-lg"
      :class="onBrand ? 'bg-white' : 'bg-brand'"
    >
      <img
        src="/img/logo.webp"
        alt=""
        width="192"
        height="192"
        class="size-8"
      >
    </span>
    <span v-if="!compact">Böta<span :class="onBrand ? 'text-white/75' : 'text-primary'">loğim</span></span>
  </component>
</template>
