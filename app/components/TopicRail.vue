<script setup lang="ts">
/**
 * The rail between topic circles inside a chapter card: a line above the circle (from the row
 * before) and one below it (to the next row), green once the topic it leaves from is done. `null`
 * leaves that half out. The row must be `relative`, with its circle 40 px wide after 20 px padding.
 */
defineProps<{ up: boolean | null, down: boolean | null }>()
</script>

<template>
  <span
    v-if="up !== null"
    aria-hidden="true"
    class="pointer-events-none absolute start-[39px] top-0 h-[calc(50%-1.25rem)] w-0.5"
    :class="up ? 'bg-success' : 'bg-accented'"
  />
  <span
    v-if="down !== null"
    aria-hidden="true"
    class="pointer-events-none absolute start-[39px] bottom-0 h-[calc(50%-1.25rem)] w-0.5"
    :class="down ? 'bg-success' : 'bg-accented'"
  />
</template>
