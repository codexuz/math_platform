<script setup lang="ts">
/** One text in three languages. The Uzbek one is needed; RU and EN open the translations, and an empty one falls back to Uzbek. */
const props = defineProps<{ label: string, hint?: string, multiline?: boolean, required?: boolean, maxlength?: number, placeholder?: string, autofocus?: boolean, testid?: string }>()
const model = defineModel<Loc3>({ required: true })
const lang = ref<Lang3>('uz')
const shown = computed(() => (lang.value === 'uz' ? props.placeholder ?? '' : model.value.uz || props.placeholder || ''))
</script>

<template>
  <UFormField
    :label="label"
    :help="hint"
    :required="required"
  >
    <template #hint>
      <BuilderLangs
        v-model="lang"
        :items="langChips(model)"
        :label="label"
      />
    </template>
    <UTextarea
      v-if="multiline"
      :key="`t-${lang}`"
      v-model="model[lang]"
      :placeholder="shown"
      :maxlength="maxlength"
      :rows="2"
      :maxrows="8"
      autoresize
      class="w-full"
      :data-testid="testid"
    />
    <UInput
      v-else
      :key="`i-${lang}`"
      v-model="model[lang]"
      :placeholder="shown"
      :maxlength="maxlength"
      :autofocus="autofocus"
      class="w-full"
      :data-testid="testid"
    />
  </UFormField>
</template>
