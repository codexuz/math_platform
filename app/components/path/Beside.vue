<script setup lang="ts">
/** The free side of a block, for its name. */
import { BLOCK, PAD } from '#shared/look'

const props = defineProps<{ col: number, y: number }>()
const right = computed(() => props.col < 2)
const place = computed(() => right.value
  ? { left: `calc(${pathX(props.col)} + ${BLOCK + 6}px)`, right: `${PAD}px` }
  : { left: `${PAD}px`, right: `calc(100% - ${pathX(props.col)} + 6px)` })
</script>

<template>
  <span
    class="pointer-events-none absolute flex h-17 flex-col justify-center *:shrink-0"
    :class="right ? 'items-start text-start' : 'items-end text-end'"
    :style="{ ...place, top: `${y + 8}px` }"
  >
    <slot />
  </span>
</template>
