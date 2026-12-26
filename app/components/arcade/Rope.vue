<script setup lang="ts">
/** The rope: the two pull it to the side of whoever has more right answers. */
const props = defineProps<{ mine: number, theirs: number }>()
const knot = computed(() => tugKnot(props.mine, props.theirs))
</script>

<template>
  <div>
    <div class="relative overflow-hidden pt-1">
      <span
        class="absolute inset-y-0 left-1/2 w-0 border-l-2 border-dashed border-accented"
        aria-hidden="true"
      />
      <img
        src="/img/games/pullers.webp"
        alt=""
        class="relative mx-auto w-[74%] max-w-72 transition-transform duration-500 ease-out motion-reduce:transition-none"
        :style="{ transform: `translateX(${(knot - 0.5) * 34}%)` }"
      >
    </div>
    <div
      class="mt-2 flex h-3 gap-0.5 overflow-hidden rounded-full"
      data-testid="rope"
      :data-knot="knot.toFixed(2)"
      aria-hidden="true"
    >
      <span
        class="bg-violet-500 transition-[width] duration-500 ease-out"
        :style="{ width: `${Math.min(92, Math.max(8, (1 - knot) * 100))}%` }"
      />
      <span class="flex-1 bg-blue-500" />
    </div>
  </div>
</template>
