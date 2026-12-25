<script setup lang="ts">
/** A ranking table: place, animal (or initials), name and a value; the learner's own row is highlighted. */
defineProps<{ rows: { rank: number, name: string, avatar?: string | null, value: string | number, me: boolean, sub?: string }[] }>()
</script>

<template>
  <div class="divide-y divide-default">
    <div
      v-for="r in rows"
      :key="`${r.rank}-${r.name}`"
      class="flex items-center gap-3 px-3 py-2.5"
      :class="[r.me ? 'rounded-2xl bg-primary/10' : '']"
      :data-testid="r.me ? 'rank-me' : undefined"
    >
      <span class="w-8 shrink-0 text-center font-extrabold text-muted tabular">{{ r.rank }}</span>
      <span
        v-if="r.avatar"
        class="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-2xl leading-none"
        aria-hidden="true"
      >{{ r.avatar }}</span>
      <UAvatar
        v-else
        :alt="r.name"
        size="sm"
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
