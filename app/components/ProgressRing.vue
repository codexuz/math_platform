<script setup lang="ts">
/** How much is done, as a ring with the percent inside. On violet cards it is drawn in white. */
const props = withDefaults(defineProps<{ percent: number, size?: number, light?: boolean, label?: string }>(), { size: 56 })
const R = 20
const turn = 2 * Math.PI * R
const off = computed(() => turn * (1 - Math.min(100, Math.max(0, props.percent)) / 100))
</script>

<template>
  <span
    class="relative grid shrink-0 place-items-center"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="label ?? `${percent}%`"
  >
    <svg
      viewBox="0 0 48 48"
      class="absolute inset-0 size-full -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        :r="R"
        fill="none"
        stroke-width="6"
        :class="light ? 'stroke-white/25' : 'stroke-(--ui-bg-accented)'"
      />
      <circle
        v-if="percent > 0"
        cx="24"
        cy="24"
        :r="R"
        fill="none"
        stroke-width="6"
        stroke-linecap="round"
        class="transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
        :class="light ? 'stroke-white' : 'stroke-correct'"
        :stroke-dasharray="turn"
        :stroke-dashoffset="off"
      />
    </svg>
    <UIcon
      v-if="percent >= 100"
      name="i-lucide-check"
      class="size-1/2"
      :class="light ? 'text-white' : 'text-success'"
    />
    <span
      v-else
      class="font-extrabold tabular"
      :class="light ? 'text-white' : 'text-highlighted'"
      :style="{ fontSize: `${Math.round(size * 0.24)}px` }"
    >{{ percent }}%</span>
  </span>
</template>
