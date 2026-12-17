<script setup lang="ts">
/** Floating maths symbols for the blue sections. Decorative only. */
withDefaults(defineProps<{ dense?: boolean }>(), { dense: false })
const items = [
  { s: 'π', c: 'left-[4%] top-[18%] text-6xl', r: '-12deg', d: '0s' },
  { s: '÷', c: 'left-[44%] top-[8%] text-5xl', r: '8deg', d: '1.2s' },
  { s: '√', c: 'right-[6%] top-[14%] text-6xl', r: '10deg', d: '.6s' },
  { s: '+', c: 'left-[10%] bottom-[16%] text-7xl', r: '0deg', d: '2s' },
  { s: '=', c: 'right-[42%] bottom-[10%] text-6xl', r: '-6deg', d: '1.6s' },
  { s: '∞', c: 'right-[8%] bottom-[22%] text-6xl', r: '-8deg', d: '.9s' },
  { s: 'x²', c: 'left-[30%] bottom-[34%] text-4xl', r: '12deg', d: '2.4s' }
]
</script>

<template>
  <div
    class="pointer-events-none absolute inset-0 select-none overflow-hidden"
    aria-hidden="true"
  >
    <div class="absolute -right-40 -top-40 size-[34rem] rounded-full bg-dodger-300/40 blur-3xl" />
    <div class="absolute -bottom-48 -left-32 size-[30rem] rounded-full bg-dodger-700/40 blur-3xl" />
    <div class="absolute inset-0 opacity-[0.10] [background-image:radial-gradient(white_1.2px,transparent_1.2px)] [background-size:22px_22px]" />
    <span
      v-for="(it, i) in items.slice(0, dense ? 7 : 5)"
      :key="i"
      class="float absolute font-black text-white/15"
      :class="it.c"
      :style="{ '--r': it.r, 'animationDelay': it.d }"
    >{{ it.s }}</span>
  </div>
</template>
