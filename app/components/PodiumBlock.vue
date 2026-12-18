<script setup lang="ts">
/**
 * One step of the leaderboard podium, drawn in SVG as a 3D block: a lit top face in perspective,
 * a front face that darkens towards the floor, a bevel highlight and the place number pressed into
 * the front. First is gold and tallest, second violet, third coral. Scales with its column.
 */
const props = defineProps<{ rank: 1 | 2 | 3 | number }>()
const id = useId()

const STEPS: Record<number, { h: number, top: string, light: string, dark: string, edge: string }> = {
  1: { h: 118, top: '#fde68a', light: '#fbbf24', dark: '#d97706', edge: '#92400e' },
  2: { h: 86, top: '#ddd6fe', light: '#8b5cf6', dark: '#6d28d9', edge: '#4c1d95' },
  3: { h: 62, top: '#fecdd3', light: '#fb7185', dark: '#e11d48', edge: '#881337' }
}
const s = computed(() => STEPS[props.rank] ?? STEPS[3]!)
const D = 16 // depth of the top face
const W = 120
const total = computed(() => D + s.value.h)
</script>

<template>
  <svg
    :viewBox="`0 0 ${W} ${total}`"
    class="block h-auto w-full overflow-visible"
    role="img"
    :aria-label="String(rank)"
  >
    <defs>
      <linearGradient
        :id="`${id}-front`"
        x1="0"
        y1="0"
        x2="0"
        y2="1"
      >
        <stop
          offset="0"
          :stop-color="s.light"
        />
        <stop
          offset="1"
          :stop-color="s.dark"
        />
      </linearGradient>
      <linearGradient
        :id="`${id}-top`"
        x1="0"
        y1="0"
        x2="0"
        y2="1"
      >
        <stop
          offset="0"
          :stop-color="s.top"
        />
        <stop
          offset="1"
          :stop-color="s.light"
        />
      </linearGradient>
      <!-- Light from the left: the front's right side falls into shade. -->
      <linearGradient
        :id="`${id}-shade`"
        x1="0"
        y1="0"
        x2="1"
        y2="0"
      >
        <stop
          offset="0"
          stop-color="#ffffff"
          stop-opacity="0.12"
        />
        <stop
          offset="0.55"
          stop-color="#ffffff"
          stop-opacity="0"
        />
        <stop
          offset="1"
          stop-color="#000000"
          stop-opacity="0.14"
        />
      </linearGradient>
    </defs>

    <!-- Top face, receding: narrower at the back. -->
    <polygon
      :points="`9,0 ${W - 9},0 ${W},${D} 0,${D}`"
      :fill="`url(#${id}-top)`"
    />
    <!-- Front face. -->
    <rect
      x="0"
      :y="D"
      :width="W"
      :height="s.h"
      :fill="`url(#${id}-front)`"
    />
    <rect
      x="0"
      :y="D"
      :width="W"
      :height="s.h"
      :fill="`url(#${id}-shade)`"
    />
    <!-- Bevel: a bright lip along the top edge and darker side edges. -->
    <rect
      x="0"
      :y="D"
      :width="W"
      height="3"
      fill="#ffffff"
      fill-opacity="0.35"
    />
    <rect
      x="0"
      :y="D"
      width="2"
      :height="s.h"
      fill="#ffffff"
      fill-opacity="0.25"
    />
    <rect
      :x="W - 2"
      :y="D"
      width="2"
      :height="s.h"
      :fill="s.edge"
      fill-opacity="0.35"
    />

    <!-- The number, pressed in: a dark lower edge under a white face. -->
    <text
      :x="W / 2"
      :y="D + 46"
      text-anchor="middle"
      font-size="42"
      font-weight="900"
      :fill="s.edge"
      fill-opacity="0.55"
      class="font-sans"
    >{{ rank }}</text>
    <text
      :x="W / 2"
      :y="D + 43"
      text-anchor="middle"
      font-size="42"
      font-weight="900"
      fill="#ffffff"
      class="font-sans"
    >{{ rank }}</text>
  </svg>
</template>
