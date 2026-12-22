<script setup lang="ts">
/** One step of the path: a flat block seen from a corner, its icon on top. It sinks when its button is pressed (`group`). */
import { PAINT, PAINT_DARK, type Tone } from '#shared/look'

const props = defineProps<{ tone: Tone, icon: string }>()
const id = useId()
const paint = computed(() => {
  const l = PAINT[props.tone]
  const d = PAINT_DARK[props.tone] ?? l
  return Object.fromEntries((Object.keys(l) as (keyof typeof l)[]).flatMap(k => [[`--l-${k}`, l[k]], [`--d-${k}`, d[k]]]))
})
</script>

<template>
  <span
    class="path-block relative block size-26"
    :style="paint"
  >
    <svg
      viewBox="0 0 104 104"
      class="size-full"
      aria-hidden="true"
      stroke-linejoin="round"
    >
      <defs>
        <linearGradient
          :id="id"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
        >
          <stop
            offset="0.46"
            style="stop-color: var(--left)"
          />
          <stop
            offset="0.54"
            style="stop-color: var(--right)"
          />
        </linearGradient>
      </defs>
      <path
        d="M52 44L95 69L52 94L9 69z"
        fill="#16112b"
        stroke="#16112b"
        stroke-width="12"
        style="opacity: var(--shade)"
      />
      <path
        d="M11 36L52 60L93 36V62L52 86L11 62z"
        :fill="`url(#${id})`"
        :stroke="`url(#${id})`"
        stroke-width="14"
      />
      <g class="transition-transform duration-100 group-active:translate-y-[7px]">
        <path
          d="M52 12L93 36L52 60L11 36z"
          stroke-width="14"
          style="fill: var(--top); stroke: var(--top)"
        />
        <path
          d="M52 15L87 36L52 57L17 36z"
          stroke-width="8"
          style="fill: var(--shine); stroke: var(--shine)"
        />
      </g>
    </svg>
    <span class="absolute left-8 top-4 grid size-10 place-items-center transition-transform duration-100 group-active:translate-y-[7px]">
      <UIcon
        :name="icon"
        class="size-9 [&_*]:stroke-[2.8]"
        style="color: var(--icon); transform: scaleY(0.8)"
      />
    </span>
  </span>
</template>
