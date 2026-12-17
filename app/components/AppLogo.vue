<script setup lang="ts">
withDefaults(defineProps<{ inverted?: boolean }>(), { inverted: false })
const name = useRuntimeConfig().public.siteName as string
</script>

<template>
  <NuxtLink
    to="/"
    class="inline-flex items-center gap-2 font-black text-xl tracking-tight"
    :aria-label="name"
  >
    <span
      class="grid size-9 place-items-center rounded-xl"
      :class="inverted ? 'bg-white' : 'bg-dodger-500'"
    >
      <svg
        viewBox="0 0 32 32"
        class="size-6"
        aria-hidden="true"
      >
        <path
          d="M7 11h18M12 11v12M20 11c0 5-.5 8.5 2 12"
          :stroke="inverted ? '#1e90ff' : '#fff'"
          stroke-width="3.4"
          stroke-linecap="round"
          fill="none"
        />
        <circle
          cx="25.5"
          cy="6"
          r="3"
          fill="#ffc531"
        />
      </svg>
    </span>
    <span :class="inverted ? 'text-white' : 'text-ink dark:text-white'">Math<span :class="inverted ? 'text-sun-300' : 'text-dodger-500'">mee</span></span>
  </NuxtLink>
</template>
