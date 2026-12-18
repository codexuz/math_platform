<script setup lang="ts">
/** The wordmark. `to=""` renders it without a link (inside a header link or during an exam). */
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
    <UAvatar
      icon="i-lucide-pi"
      size="md"
      :ui="onBrand ? { root: 'bg-white rounded-lg', icon: 'text-primary-600 size-5' } : { root: 'bg-brand rounded-lg', icon: 'text-white size-5' }"
    />
    <span v-if="!compact">Math<span :class="onBrand ? 'text-white/75' : 'text-primary'">mee</span></span>
  </component>
</template>
