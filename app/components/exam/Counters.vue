<script setup lang="ts">
/** Answered and blank counts side by side. */
defineProps<{ answered: number, blank: number }>()
const { t } = useI18n()
</script>

<template>
  <div class="grid grid-cols-2 divide-x divide-default rounded-2xl border border-default bg-default py-4">
    <div class="flex items-center gap-3 px-4">
      <span class="flex size-10 items-center justify-center rounded-full ring-2 ring-success">
        <UIcon
          name="i-lucide-check"
          class="size-5 text-success"
        />
      </span>
      <div>
        <p class="text-2xl leading-none font-bold text-highlighted tabular">
          {{ answered }}
        </p>
        <p class="mt-1 text-xs text-muted">
          {{ t('ex.answered') }}
        </p>
      </div>
    </div>
    <div class="flex items-center gap-3 px-4">
      <span class="flex size-10 items-center justify-center rounded-full ring-2 ring-accented">
        <UIcon
          name="i-lucide-x"
          class="size-5 text-muted"
        />
      </span>
      <div>
        <p class="text-2xl leading-none font-bold text-highlighted tabular">
          {{ blank }}
        </p>
        <p class="mt-1 text-xs text-muted">
          {{ t('ex.blank') }}
        </p>
      </div>
    </div>
  </div>
</template>
