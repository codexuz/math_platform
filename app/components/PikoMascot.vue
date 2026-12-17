<script setup lang="ts">
/**
 * Piko, the platform's mascot: a round dodger-blue character with π on its belly. Pure SVG, so it
 * is sharp at any size and costs no request. The mood moves its arms, eyes and mouth.
 */
const props = withDefaults(defineProps<{
  mood?: 'happy' | 'wave' | 'cheer' | 'think'
  size?: number | string
}>(), { mood: 'happy', size: 96 })

const left = computed(() => props.mood === 'cheer' ? 'rotate(150 24 62)' : 'rotate(25 18 70)')
const right = computed(() => (props.mood === 'wave' || props.mood === 'cheer') ? 'rotate(-150 96 62)' : props.mood === 'think' ? 'rotate(-120 92 70) translate(-8 6)' : 'rotate(-25 102 70)')
const look = computed(() => props.mood === 'think' ? { x: 1, y: -3 } : { x: 2, y: 2 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 120 120"
    role="img"
    aria-label="Piko"
    class="shrink-0 overflow-visible"
  >
    <ellipse
      cx="60"
      cy="113"
      rx="30"
      ry="4.5"
      fill="#0f2547"
      opacity=".12"
    />
    <ellipse
      cx="45"
      cy="104"
      rx="10"
      ry="6"
      fill="#0b58b5"
    />
    <ellipse
      cx="75"
      cy="104"
      rx="10"
      ry="6"
      fill="#0b58b5"
    />
    <ellipse
      cx="18"
      cy="70"
      rx="9"
      ry="14"
      fill="#1e90ff"
      :transform="left"
    />
    <ellipse
      cx="102"
      cy="70"
      rx="9"
      ry="14"
      fill="#1e90ff"
      :transform="right"
    />
    <path
      d="M60 14c26 0 44 20 44 48 0 26-18 44-44 44S16 88 16 62c0-28 18-48 44-48z"
      fill="#1e90ff"
    />
    <path
      d="M55 17c1-9 9-14 17-11-6 2-8 6-7 12z"
      fill="#1e90ff"
    />
    <ellipse
      cx="60"
      cy="81"
      rx="27"
      ry="20"
      fill="#8ecbff"
      opacity=".55"
    />
    <path
      d="M47 74h26M54 74v15M66 74c0 7 0 11 3.5 15"
      stroke="#fff"
      stroke-width="4.5"
      stroke-linecap="round"
      fill="none"
    />
    <circle
      cx="45"
      cy="48"
      r="11.5"
      fill="#fff"
    />
    <circle
      cx="75"
      cy="48"
      r="11.5"
      fill="#fff"
    />
    <circle
      :cx="45 + look.x"
      :cy="48 + look.y"
      r="5.8"
      fill="#0f2547"
    />
    <circle
      :cx="75 + look.x"
      :cy="48 + look.y"
      r="5.8"
      fill="#0f2547"
    />
    <circle
      :cx="47 + look.x"
      :cy="46 + look.y"
      r="1.9"
      fill="#fff"
    />
    <circle
      :cx="77 + look.x"
      :cy="46 + look.y"
      r="1.9"
      fill="#fff"
    />
    <ellipse
      cx="33"
      cy="61"
      rx="5"
      ry="3"
      fill="#ff8fa3"
      opacity=".75"
    />
    <ellipse
      cx="87"
      cy="61"
      rx="5"
      ry="3"
      fill="#ff8fa3"
      opacity=".75"
    />
    <path
      v-if="mood === 'cheer'"
      d="M52 60q8 11 16 0z"
      fill="#0f2547"
    />
    <path
      v-else-if="mood === 'think'"
      d="M55 63h10"
      stroke="#0f2547"
      stroke-width="3"
      stroke-linecap="round"
    />
    <path
      v-else
      d="M53 60q7 7 14 0"
      stroke="#0f2547"
      stroke-width="3"
      stroke-linecap="round"
      fill="none"
    />
  </svg>
</template>
