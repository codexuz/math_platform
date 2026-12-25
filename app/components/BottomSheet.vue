<script setup lang="ts">
/** A panel that slides up from the bottom, as in the app; a click outside, a drag down or Esc closes it. */
defineProps<{ title: string, titleHidden?: boolean }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <UDrawer
    v-model:open="open"
    :title="title"
    :ui="{
      overlay: 'bg-ink/50',
      content: 'mx-auto max-w-xl rounded-t-3xl pb-[env(safe-area-inset-bottom)] game',
      container: 'gap-4 px-5 pt-2 pb-5 overflow-y-auto',
      header: titleHidden ? 'sr-only' : 'shrink-0 pt-3',
      title: 'text-xl font-extrabold text-highlighted'
    }"
  >
    <template #body>
      <div class="flex flex-col gap-3.5">
        <slot />
      </div>
    </template>
  </UDrawer>
</template>
