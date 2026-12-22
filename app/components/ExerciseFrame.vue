<script setup lang="ts">
/**
 * Questions beside what they are about. A recording stays above them. A reading text stands beside
 * them on wide screens and takes turns with them on phones.
 */
defineProps<{ material: MaterialView | null | undefined, attempt?: number, /** Never side by side: for the phone in the builder and the narrow player. */ narrow?: boolean }>()
const { t } = useI18n()
const view = defineModel<'text' | 'questions'>('view', { default: 'text' })
</script>

<template>
  <slot v-if="!material" />
  <div
    v-else-if="material.audio"
    class="space-y-5"
  >
    <ExerciseMaterial
      :material="material"
      :attempt="attempt"
      class="rounded-2xl border border-default bg-default p-4 sm:p-5"
    />
    <slot />
  </div>
  <div
    v-else
    :class="narrow ? '' : 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-6'"
  >
    <div
      class="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-elevated p-1"
      :class="narrow ? '' : 'lg:hidden'"
      role="tablist"
    >
      <button
        v-for="v in (['text', 'questions'] as const)"
        :key="v"
        type="button"
        role="tab"
        :aria-selected="view === v"
        class="min-h-11 rounded-lg px-3 font-bold focus-visible:outline-2 focus-visible:outline-primary"
        :class="view === v ? 'bg-default text-primary shadow-xs' : 'text-muted'"
        :data-testid="`frame-${v}`"
        @click="view = v"
      >
        {{ t(`task.${v}`) }}
      </button>
    </div>
    <ExerciseMaterial
      :material="material"
      class="rounded-2xl border border-default bg-default p-4 sm:p-6"
      :class="[view === 'text' ? '' : 'hidden', narrow ? '' : 'lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto']"
    />
    <div
      class="min-w-0"
      :class="[view === 'questions' ? '' : 'hidden', narrow ? '' : 'lg:block']"
    >
      <slot />
    </div>
  </div>
</template>
