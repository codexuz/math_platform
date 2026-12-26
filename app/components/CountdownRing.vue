<script setup lang="ts">
/** The seconds before something can be closed: a ring that runs out around the number, then a cross. */
defineProps<{ left: number, total: number }>()
defineEmits<{ close: [] }>()
const { t } = useI18n()
const TURN = 2 * Math.PI * 20
</script>

<template>
  <button
    type="button"
    class="relative grid size-11 shrink-0 place-items-center rounded-full bg-black/55 text-white transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary enabled:active:scale-95"
    :disabled="left > 0"
    :aria-label="left > 0 ? t('ads.wait', { n: left }) : t('ads.close')"
    data-testid="notice-close"
    @click="$emit('close')"
  >
    <svg
      v-if="left > 0"
      viewBox="0 0 48 48"
      class="absolute inset-0 size-full -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="rgb(255 255 255 / 0.3)"
        stroke-width="3.5"
      />
      <circle
        class="run"
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="white"
        stroke-width="3.5"
        stroke-linecap="round"
        :stroke-dasharray="TURN"
        :style="{ '--turn': TURN, 'animationDuration': `${total}s` }"
      />
    </svg>
    <span
      v-if="left > 0"
      class="text-base font-extrabold tabular-nums"
    >{{ left }}</span>
    <UIcon
      v-else
      name="i-lucide-x"
      class="size-6"
    />
  </button>
</template>

<style scoped>
.run { animation: run linear forwards; }
@keyframes run { to { stroke-dashoffset: var(--turn); } }
</style>
