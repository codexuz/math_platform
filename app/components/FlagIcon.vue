<script setup lang="ts">
/**
 * A small flag for a language: Uzbekistan for uz, Russia for ru, the United Kingdom for en, Germany
 * for de, China for zh. Drawn
 * as inline SVG (no image request), in a 3:2 box with a hairline edge so white stripes stay visible
 * on white surfaces. Decorative: the language name sits next to it.
 */
const props = withDefaults(defineProps<{ code: string, size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })
const id = useId()
const box = computed(() => ({ sm: 'h-3 w-[1.125rem]', md: 'h-3.5 w-[1.3125rem]', lg: 'h-5 w-[1.875rem]' })[props.size])
// Uzbekistan's twelve stars: rows of 3, 4 and 5, right-aligned beside the crescent.
const stars = [[3, 1.6], [4, 3.4], [5, 5.2]].flatMap(([n, y]) => Array.from({ length: n! }, (_, i) => ({ x: 14.6 - (n! - 1 - i) * 1.5, y: y! })))
</script>

<template>
  <span
    class="inline-block shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/15 ring-inset dark:ring-white/20"
    :class="box"
    aria-hidden="true"
  >
    <svg
      v-if="code === 'uz'"
      viewBox="0 0 30 20"
      class="size-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect
        width="30"
        height="20"
        fill="#fff"
      />
      <rect
        width="30"
        height="6.4"
        fill="#0099B5"
      />
      <rect
        y="13.6"
        width="30"
        height="6.4"
        fill="#1EB53A"
      />
      <rect
        y="6.4"
        width="30"
        height="0.5"
        fill="#CE1126"
      />
      <rect
        y="13.1"
        width="30"
        height="0.5"
        fill="#CE1126"
      />
      <circle
        cx="4.6"
        cy="3.3"
        r="2.3"
        fill="#fff"
      />
      <circle
        cx="5.5"
        cy="3.3"
        r="2.1"
        fill="#0099B5"
      />
      <circle
        v-for="(s, i) in stars"
        :key="i"
        :cx="s.x"
        :cy="s.y"
        r="0.42"
        fill="#fff"
      />
    </svg>
    <svg
      v-else-if="code === 'ru'"
      viewBox="0 0 30 20"
      class="size-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect
        width="30"
        height="20"
        fill="#fff"
      />
      <rect
        y="6.67"
        width="30"
        height="6.67"
        fill="#0039A6"
      />
      <rect
        y="13.33"
        width="30"
        height="6.67"
        fill="#D52B1E"
      />
    </svg>
    <svg
      v-else-if="code === 'en'"
      viewBox="0 0 60 30"
      class="size-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <clipPath :id="`${id}-t`">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <rect
        width="60"
        height="30"
        fill="#012169"
      />
      <path
        d="M0,0 L60,30 M60,0 L0,30"
        stroke="#fff"
        stroke-width="6"
      />
      <path
        d="M0,0 L60,30 M60,0 L0,30"
        :clip-path="`url(#${id}-t)`"
        stroke="#C8102E"
        stroke-width="4"
      />
      <path
        d="M30,0 v30 M0,15 h60"
        stroke="#fff"
        stroke-width="10"
      />
      <path
        d="M30,0 v30 M0,15 h60"
        stroke="#C8102E"
        stroke-width="6"
      />
    </svg>
    <svg
      v-else-if="code === 'de'"
      viewBox="0 0 30 20"
      class="size-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect
        width="30"
        height="20"
        fill="#FFCE00"
      />
      <rect
        width="30"
        height="13.33"
        fill="#DD0000"
      />
      <rect
        width="30"
        height="6.67"
        fill="#000"
      />
    </svg>
    <svg
      v-else-if="code === 'zh'"
      viewBox="0 0 30 20"
      class="size-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect
        width="30"
        height="20"
        fill="#DE2910"
      />
      <path
        d="M0,-1 L0.2245,-0.309 L0.9511,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.9511,-0.309 L-0.2245,-0.309 z"
        transform="translate(5 5) scale(3)"
        fill="#FFDE00"
      />
      <path
        d="M0,-1 L0.2245,-0.309 L0.9511,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.9511,-0.309 L-0.2245,-0.309 z"
        transform="translate(10 2) rotate(239.0)"
        fill="#FFDE00"
      />
      <path
        d="M0,-1 L0.2245,-0.309 L0.9511,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.9511,-0.309 L-0.2245,-0.309 z"
        transform="translate(12 4) rotate(261.9)"
        fill="#FFDE00"
      />
      <path
        d="M0,-1 L0.2245,-0.309 L0.9511,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.9511,-0.309 L-0.2245,-0.309 z"
        transform="translate(12 7) rotate(-74.1)"
        fill="#FFDE00"
      />
      <path
        d="M0,-1 L0.2245,-0.309 L0.9511,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.9511,-0.309 L-0.2245,-0.309 z"
        transform="translate(10 9) rotate(-51.3)"
        fill="#FFDE00"
      />
    </svg>
  </span>
</template>
