<script setup lang="ts">
/** UZ RU EN next to a field: which language it shows. One without text yet has an open ring. */
defineProps<{ items: { value: Lang3, name: string, filled: boolean }[], label: string }>()
const model = defineModel<Lang3>({ required: true })
</script>

<template>
  <span
    class="inline-flex gap-0.5"
    role="group"
    :aria-label="`${label}: language`"
  >
    <button
      v-for="l in items"
      :key="l.value"
      type="button"
      class="flex h-6 items-center gap-1 rounded-md px-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary"
      :class="model === l.value ? 'bg-primary/12 text-primary' : 'text-muted hover:text-highlighted'"
      :aria-pressed="model === l.value"
      :title="l.filled ? l.name : `${l.name}: no text yet`"
      @click="model = l.value"
    >
      <span
        class="size-1.5 rounded-full border border-current"
        :class="l.filled ? 'bg-current' : ''"
      />{{ l.value.toUpperCase() }}
    </button>
  </span>
</template>
