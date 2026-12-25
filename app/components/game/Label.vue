<script setup lang="ts">
/** A word, a sentence with a gap, or an expression: fractions are drawn as fractions, the gap as a box. */
import { labelParts } from '#shared/look'

const props = defineProps<{ label: string, /** What belongs in the gap, once it is known. */ fill?: string | null }>()
const parts = computed(() => labelParts(props.label))
</script>

<template>
  <span class="wrap-anywhere">
    <template
      v-for="(p, i) in parts"
      :key="i"
    >
      <span
        v-if="'over' in p"
        class="mx-[0.12em] inline-flex flex-col items-center align-middle leading-[1.15]"
        role="img"
        :aria-label="`${p.over}/${p.under}`"
      >
        <span>{{ p.over }}</span>
        <span class="h-0.5 w-full min-w-[1em] rounded-full bg-current" />
        <span>{{ p.under }}</span>
      </span>
      <span
        v-else-if="'hole' in p"
        class="mx-[0.1em] inline-block min-w-[2.2em] rounded-lg border-2 px-[0.3em] text-center leading-[1.35]"
        :class="fill ? 'border-correct bg-jade-soft text-jade-700 dark:text-jade-300' : 'border-dashed border-primary/50 bg-violet-soft text-primary'"
        :aria-label="fill ? undefined : '…'"
      >{{ fill || '&nbsp;' }}</span>
      <template v-else>{{ p.text }}</template>
    </template>
  </span>
</template>
