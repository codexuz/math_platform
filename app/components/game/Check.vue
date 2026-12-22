<script setup lang="ts">
/** The button that hands in a move, with one to start the move over. */
defineProps<{ ready: boolean, clearable?: boolean }>()
defineEmits<{ check: [], clear: [] }>()
const { t } = useI18n()
</script>

<template>
  <div class="flex gap-3">
    <UButton
      v-if="clearable"
      icon="i-lucide-eraser"
      color="neutral"
      variant="outline"
      size="xl"
      class="px-4"
      :aria-label="t('g.play.undo')"
      data-testid="clear"
      @click="$emit('clear')"
    />
    <UButton
      :label="t('g.play.check')"
      color="success"
      size="xl"
      class="flex-1 justify-center"
      :disabled="!ready"
      data-testid="check"
      @click="$emit('check')"
    />
  </div>
</template>
