<script setup lang="ts">
/** A ranking table: place, avatar, name and a value; the student's own row is highlighted. */
defineProps<{ rows: { rank: number, name: string, value: string | number, me: boolean, sub?: string }[], dense?: boolean }>()
const MEDAL: Record<number, 'warning' | 'neutral' | 'error'> = { 1: 'warning', 2: 'neutral', 3: 'error' }
</script>

<template>
  <div class="divide-y divide-default">
    <div
      v-for="r in rows"
      :key="`${r.rank}-${r.name}`"
      class="flex items-center gap-3"
      :class="[dense ? 'px-1 py-2' : 'px-4 py-3', r.me ? 'bg-primary/10' : '']"
      :data-testid="r.me ? 'rank-me' : undefined"
    >
      <UBadge
        :label="String(r.rank)"
        :color="MEDAL[r.rank] ?? 'neutral'"
        :variant="r.rank <= 3 ? 'solid' : 'soft'"
        class="min-w-7 justify-center tabular"
      />
      <UAvatar
        :alt="r.name"
        :size="dense ? 'xs' : 'sm'"
      />
      <div class="min-w-0 flex-1">
        <p class="truncate font-bold text-highlighted">
          {{ r.name }}
        </p>
        <p
          v-if="r.sub"
          class="text-xs text-muted"
        >
          {{ r.sub }}
        </p>
      </div>
      <span class="font-extrabold text-primary tabular">{{ r.value }}</span>
    </div>
  </div>
</template>
