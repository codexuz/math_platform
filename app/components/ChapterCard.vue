<script setup lang="ts">
/**
 * A chapter (bo'lim) on the course page, as on Ziyoly: a grey card whose header folds its topics in
 * and out. The header has the chapter's name, a line under it ("1-bo'lim | 5 ta mavzu"), a thin bar
 * with done/total, and the chevron in its own column. With no name it is a headerless grey card
 * that stays open (a course without chapters).
 */
const props = defineProps<{ name: string | null, sub?: string, done?: number, total?: number, testid?: string }>()
const open = defineModel<boolean>('open', { default: true })
const id = useId()
const pct = computed(() => (props.total ? `${Math.round((props.done ?? 0) / props.total * 100)}%` : '0%'))
</script>

<template>
  <div
    class="overflow-hidden rounded-2xl bg-elevated"
    :data-testid="testid"
  >
    <button
      v-if="name"
      type="button"
      class="group flex w-full items-stretch text-start transition-colors hover:bg-accented/30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      :class="open && 'border-b border-accented'"
      :aria-expanded="open"
      :aria-controls="id"
      @click="open = !open"
    >
      <span class="min-w-0 flex-1 px-5 py-4">
        <span class="block text-lg font-semibold text-balance text-highlighted">{{ name }}</span>
        <span
          v-if="sub"
          class="mt-0.5 block text-sm text-toned"
        >{{ sub }}</span>
        <span
          v-if="total"
          class="mt-3 flex items-center gap-3"
        >
          <span class="h-1.5 max-w-64 flex-1 overflow-hidden rounded-full bg-accented">
            <span
              class="block h-full rounded-full bg-success transition-[width] duration-500"
              :style="{ width: pct }"
            />
          </span>
          <span class="text-sm font-semibold text-muted tabular">{{ done ?? 0 }}/{{ total }}</span>
        </span>
      </span>
      <span class="grid w-14 shrink-0 place-items-center border-s border-accented text-muted group-hover:text-highlighted sm:w-16">
        <UIcon
          name="i-lucide-chevron-down"
          class="size-5 transition-transform duration-200"
          :class="open && 'rotate-180'"
        />
      </span>
    </button>
    <div
      v-show="open || !name"
      :id="id"
    >
      <slot />
    </div>
  </div>
</template>
