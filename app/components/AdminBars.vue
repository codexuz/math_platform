<script setup lang="ts">
/** A ranked list with a horizontal bar per row and its number at the bar's end (devices, pages …). */
const props = withDefaults(defineProps<{
  items: { key: string, label?: string, n: number, hint?: string, to?: string }[]
  /** Print each row's share of the total instead of its number (the number shows on hover). */
  share?: boolean
  empty?: string
}>(), { share: false, empty: 'No data yet.' })
const max = computed(() => Math.max(1, ...props.items.map(i => i.n)))
const sum = computed(() => props.items.reduce((s, i) => s + i.n, 0) || 1)
const nf = new Intl.NumberFormat('en-GB')
</script>

<template>
  <ul
    v-if="items.length"
    class="admin-bars space-y-2.5"
  >
    <li
      v-for="it in items"
      :key="it.key"
      class="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-3 text-sm sm:grid-cols-[minmax(0,13rem)_1fr]"
    >
      <span
        class="truncate"
        :title="it.label ?? it.key"
      >
        <ULink
          v-if="it.to"
          :to="it.to"
          class="text-highlighted hover:underline"
        >{{ it.label ?? it.key }}</ULink>
        <template v-else>{{ it.label ?? it.key }}</template>
        <span
          v-if="it.hint"
          class="ms-1 text-xs text-muted"
        >{{ it.hint }}</span>
      </span>
      <span class="flex min-w-0 items-center gap-2">
        <span
          class="h-3 shrink-0 rounded-e-[4px] bg-(--series-1)"
          :style="{ width: `calc((100% - 4rem) * ${it.n / max})`, minWidth: it.n ? '2px' : '0' }"
        />
        <span
          class="shrink-0 tabular text-highlighted"
          :title="share ? nf.format(it.n) : undefined"
        >{{ share ? `${Math.round((it.n / sum) * 100)}%` : nf.format(it.n) }}</span>
      </span>
    </li>
  </ul>
  <p
    v-else
    class="text-sm text-muted"
  >
    {{ empty }}
  </p>
</template>

<style scoped>
.admin-bars { --series-1: #257de0; }
:global(.dark) .admin-bars { --series-1: #338ced; }
</style>
