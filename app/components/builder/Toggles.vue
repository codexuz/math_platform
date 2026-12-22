<script setup lang="ts" generic="T extends string | number">
/** Several choices as buttons that stay pressed. */
const props = defineProps<{ items: { value: T, label: string, icon?: string }[], label: string }>()
const model = defineModel<T[]>({ required: true })
// Kept in the order the choices are listed.
const flip = (v: T) => { model.value = props.items.map(i => i.value).filter(x => (x === v ? !model.value.includes(v) : model.value.includes(x))) as T[] }
</script>

<template>
  <div
    class="flex flex-wrap gap-1.5"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="i in items"
      :key="i.value"
      type="button"
      class="flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary"
      :class="model.includes(i.value) ? 'border-primary bg-primary/10 text-primary' : 'border-default bg-default text-toned hover:border-primary/50'"
      :aria-pressed="model.includes(i.value)"
      @click="flip(i.value)"
    >
      <UIcon
        v-if="i.icon"
        :name="i.icon"
        class="size-4"
      />{{ i.label }}
    </button>
  </div>
</template>
