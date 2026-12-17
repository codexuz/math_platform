<script setup lang="ts">
/** The wordmark. `to=""` renders it without a link (inside a header link or during an exam). */
withDefaults(defineProps<{ compact?: boolean, to?: string }>(), { compact: false, to: '/' })
const name = useRuntimeConfig().public.siteName as string
const ULink = resolveComponent('ULink')
</script>

<template>
  <component
    :is="to ? ULink : 'span'"
    :to="to || undefined"
    class="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-highlighted"
    :aria-label="to ? name : undefined"
  >
    <UAvatar
      icon="i-lucide-pi"
      size="md"
      :ui="{ root: 'bg-primary rounded-md', icon: 'text-inverted size-5' }"
    />
    <span v-if="!compact">Math<span class="text-primary">mee</span></span>
  </component>
</template>
