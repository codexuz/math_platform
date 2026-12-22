<script setup lang="ts">
/** The chest at the end of a unit: closed and grey, ready, or opened. */
const props = withDefaults(defineProps<{ state: PathUnit['chest'], size?: number }>(), { size: 88 })
const paint = computed(() => props.state === 'locked' ? ['#a9b4be', '#8d99a5', '#c9d1d8', '#7b8695'] : ['#b8672c', '#8a4618', '#f5b400', '#ffe08a'])
</script>

<template>
  <svg
    :width="size"
    :height="size * 0.88"
    viewBox="0 0 84 74"
    aria-hidden="true"
  >
    <template v-if="state === 'taken'">
      <path
        d="M12 32L18 8q1-5 7-5h34q6 0 7 5l6 24z"
        :fill="paint[1]"
      />
      <path
        d="M18 30l5-20h38l5 20z"
        fill="#5b2c0c"
      />
    </template>
    <template v-else>
      <path
        d="M10 36V26Q10 8 28 8h28q18 0 18 18v10z"
        :fill="paint[0]"
      />
      <path
        d="M22 36V10h8v26zM54 36V10h8v26z"
        :fill="paint[2]"
      />
    </template>
    <rect
      x="8"
      y="34"
      width="68"
      height="34"
      rx="6"
      :fill="paint[1]"
    />
    <rect
      x="8"
      y="34"
      width="68"
      height="27"
      rx="5"
      :fill="paint[0]"
    />
    <path
      d="M22 34h8v34h-8zM54 34h8v34h-8z"
      :fill="paint[2]"
    />
    <rect
      x="35"
      y="29"
      width="14"
      height="19"
      rx="4"
      :fill="paint[3]"
    />
    <rect
      x="40"
      y="35"
      width="4"
      height="8"
      rx="2"
      :fill="paint[1]"
    />
    <path
      v-if="state === 'ready'"
      d="M6 6l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM76 0l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
      fill="#f5b400"
    />
  </svg>
</template>
