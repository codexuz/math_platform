<script setup lang="ts">
/** A game's sign: white on the game's colour, with the details cut out in that colour. */
import { ARCADE_LOOK } from '#shared/look'

const props = defineProps<{ game: ArcadeKind }>()
const ink = computed(() => ARCADE_LOOK[props.game].ink)
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- A rope pulled taut, its flag in the middle. -->
    <g v-if="game === 'tug'">
      <path
        d="M2.5 12.6c3-1.4 6-1.4 9.5 0s6.5 1.4 9.5 0"
        stroke="#fff"
        stroke-width="2.4"
      />
      <rect
        x="1"
        y="9.6"
        width="4.2"
        height="6.2"
        rx="2.1"
        fill="#fff"
      />
      <rect
        x="18.8"
        y="9.6"
        width="4.2"
        height="6.2"
        rx="2.1"
        fill="#fff"
      />
      <path
        d="M12 12.4V4.6l5 2.1-5 2.1"
        :fill="ink"
        stroke="#fff"
        stroke-width="1.4"
      />
    </g>
    <!-- Two cards fanned: one ticked, one crossed. -->
    <g v-else-if="game === 'swipe'">
      <rect
        x="2.5"
        y="5.5"
        width="11"
        height="14"
        rx="2.6"
        fill="#fff"
        opacity=".7"
        transform="rotate(-10 8 12.5)"
      />
      <rect
        x="10.5"
        y="4.5"
        width="11"
        height="14"
        rx="2.6"
        fill="#fff"
        transform="rotate(8 16 11.5)"
      />
      <path
        d="M13.4 11.6l2 2 3.6-3.8"
        :stroke="ink"
        stroke-width="2"
      />
      <path
        d="M5.4 10.4l3.4 3.4M8.8 10.4l-3.4 3.4"
        :stroke="ink"
        stroke-width="1.8"
        opacity=".8"
      />
    </g>
    <!-- Blocks being put in their order. -->
    <g v-else-if="game === 'order' || game === 'steps'">
      <rect
        x="2.5"
        y="4"
        width="9"
        height="4.4"
        rx="2.2"
        fill="#fff"
      />
      <rect
        x="2.5"
        y="10"
        width="13"
        height="4.4"
        rx="2.2"
        fill="#fff"
        opacity=".85"
      />
      <rect
        x="2.5"
        y="16"
        width="6.5"
        height="4.4"
        rx="2.2"
        fill="#fff"
        opacity=".7"
      />
      <path
        d="M19 5.5v12m0 0l-2.6-2.6M19 17.5l2.6-2.6"
        stroke="#fff"
        stroke-width="2"
      />
      <path
        v-if="game === 'steps'"
        d="M4.9 6.2h0M4.9 12.2h0M4.9 18.2h0"
        :stroke="ink"
        stroke-width="2.2"
      />
    </g>
    <!-- A cloud and what falls from it. -->
    <g
      v-else-if="game === 'rain'"
      fill="#fff"
    >
      <path d="M7 13.5a4.2 4.2 0 0 1-.4-8.38A5.5 5.5 0 0 1 17.2 6.6 3.5 3.5 0 0 1 17.5 13.5z" />
      <rect
        x="6"
        y="15.6"
        width="2.2"
        height="5"
        rx="1.1"
        opacity=".85"
      />
      <rect
        x="11"
        y="15.6"
        width="2.2"
        height="6.4"
        rx="1.1"
      />
      <rect
        x="16"
        y="15.6"
        width="2.2"
        height="4"
        rx="1.1"
        opacity=".7"
      />
    </g>
    <!-- A stopwatch with a bolt in it. -->
    <g v-else-if="game === 'speed'">
      <rect
        x="9.6"
        y="1.6"
        width="4.8"
        height="2.4"
        rx="1.2"
        fill="#fff"
      />
      <circle
        cx="12"
        cy="13.4"
        r="8.4"
        fill="#fff"
      />
      <path
        d="M13 7.6l-4.2 6.4h3.2l-1 5 4.3-6.6h-3.2z"
        :fill="ink"
      />
    </g>
    <!-- Plus, minus, times and equals on keys. -->
    <g v-else>
      <path
        d="M4.9 2.5h3.7A2.4 2.4 0 0 1 11 4.9v3.7A2.4 2.4 0 0 1 8.6 11H4.9a2.4 2.4 0 0 1-2.4-2.4V4.9a2.4 2.4 0 0 1 2.4-2.4zM15.4 13h3.7a2.4 2.4 0 0 1 2.4 2.4v3.7a2.4 2.4 0 0 1-2.4 2.4h-3.7a2.4 2.4 0 0 1-2.4-2.4v-3.7a2.4 2.4 0 0 1 2.4-2.4z"
        fill="#fff"
      />
      <path
        d="M15.4 2.5h3.7a2.4 2.4 0 0 1 2.4 2.4v3.7a2.4 2.4 0 0 1-2.4 2.4h-3.7A2.4 2.4 0 0 1 13 8.6V4.9a2.4 2.4 0 0 1 2.4-2.4zM4.9 13h3.7a2.4 2.4 0 0 1 2.4 2.4v3.7a2.4 2.4 0 0 1-2.4 2.4H4.9a2.4 2.4 0 0 1-2.4-2.4v-3.7A2.4 2.4 0 0 1 4.9 13z"
        fill="#fff"
        opacity=".85"
      />
      <path
        d="M6.75 4.6v4.3M4.6 6.75h4.3M15.1 6.75h4.3M4.9 15.4l3.7 3.7M8.6 15.4l-3.7 3.7M15.1 16h4.3M15.1 18.5h4.3"
        :stroke="ink"
        stroke-width="1.7"
      />
    </g>
  </svg>
</template>
