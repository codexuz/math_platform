<script setup lang="ts">
/** A titled group of fields in the editor. */
defineProps<{ title: string, hint?: string }>()
</script>

<template>
  <section class="rounded-2xl border border-default bg-default">
    <header class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-4 sm:px-6 sm:pt-5">
      <div class="min-w-0 flex-1 basis-56">
        <h2 class="text-lg font-bold text-highlighted">
          {{ title }}
        </h2>
        <p
          v-if="hint"
          class="max-w-prose text-sm text-muted"
        >
          {{ hint }}
        </p>
      </div>
      <slot name="actions" />
    </header>
    <div class="space-y-5 p-4 sm:p-6">
      <slot />
    </div>
    <footer
      v-if="$slots.footer"
      class="border-t border-default px-4 py-3 sm:px-6"
    >
      <slot name="footer" />
    </footer>
  </section>
</template>
