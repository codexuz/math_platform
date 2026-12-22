<script setup lang="ts">
/** One text in three languages: it shows the language chosen in the header, and the Uzbek text behind an empty translation. */
defineProps<{ label: string, hint?: string, multiline?: boolean, required?: boolean, maxlength?: number, testid?: string }>()
const model = defineModel<Loc3>({ required: true })
const b = useBuilder()
const LANG_NAMES = { uz: 'Uzbek', ru: 'Russian', en: 'English' }
</script>

<template>
  <UFormField
    :label="label"
    :hint="LANG_NAMES[b.lang.value]"
    :help="hint"
    :error="required && !model.uz.trim() ? 'Needs text in Uzbek to be saved.' : undefined"
  >
    <UTextarea
      v-if="multiline"
      v-model="model[b.lang.value]"
      :placeholder="b.lang.value === 'uz' ? '' : model.uz"
      :maxlength="maxlength"
      :rows="2"
      autoresize
      class="w-full"
      :data-testid="testid"
    />
    <UInput
      v-else
      v-model="model[b.lang.value]"
      :placeholder="b.lang.value === 'uz' ? '' : model.uz"
      :maxlength="maxlength"
      class="w-full"
      :data-testid="testid"
    />
  </UFormField>
</template>
