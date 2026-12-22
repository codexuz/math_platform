<script setup lang="ts">
/** A level star, earned or empty. */
defineProps<{ size: number, on: boolean }>()
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    aria-hidden="true"
    :class="on ? '' : 'text-[#dcd8e8] dark:text-[#443e5c]'"
  >
    <path
      d="M12 1.8l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.4l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z"
      :fill="on ? '#f5b400' : 'currentColor'"
      :stroke="on ? '#c98a00' : 'currentColor'"
      stroke-width="1.2"
      stroke-linejoin="round"
    />
  </svg>
</template>
