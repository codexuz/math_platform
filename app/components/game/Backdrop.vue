<script setup lang="ts">
/** Sky over the sea, behind the games that play out in the open. */
withDefaults(defineProps<{ sea?: number }>(), { sea: 64 })
const id = useId()
</script>

<template>
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 overflow-hidden"
  >
    <svg class="size-full">
      <defs>
        <pattern
          v-for="(c, i) in ['--game-sea', '--game-sea-deep']"
          :id="`${id}-${i}`"
          :key="c"
          width="44"
          height="9"
          patternUnits="userSpaceOnUse"
          :x="i ? -14 : 0"
        ><path
          d="M0 4.5q11-9 22 0t22 0V9H0z"
          :style="{ fill: `var(${c})` }"
        /></pattern>
      </defs>
    </svg>
    <span class="absolute right-6 top-5.5 size-11 rounded-full bg-(--game-sun)" />
    <svg
      v-for="c in ['left-6 top-7 w-14', 'left-[55%] top-[38%] w-10']"
      :key="c"
      viewBox="0 0 58 35"
      class="absolute"
      :class="c"
      style="fill: var(--game-cloud)"
    ><circle
      cx="12"
      cy="23"
      r="12"
    /><circle
      cx="28"
      cy="16"
      r="16"
    /><circle
      cx="46"
      cy="23"
      r="12"
    /><rect
      x="2"
      y="23"
      width="54"
      height="12"
      rx="6"
    /></svg>
    <template
      v-for="(k, i) in [1, 0.6]"
      :key="k"
    >
      <svg
        class="absolute inset-x-0 h-[9px] w-full"
        :style="{ bottom: `${sea * k}px` }"
      ><rect
        width="100%"
        height="9"
        :fill="`url(#${id}-${i})`"
      /></svg>
      <span
        class="absolute inset-x-0 bottom-0"
        :style="{ height: `${sea * k + 0.5}px`, background: `var(${i ? '--game-sea-deep' : '--game-sea'})` }"
      />
    </template>
  </div>
</template>
