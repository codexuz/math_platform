<script setup lang="ts">
/**
 * One question and its answer field, for practice, mocks and result reviews.
 * single → option cards A–D; number / expression → a text field; two_part → one field per part;
 * matching → a row of letters for each item. After marking, `reveal` colours what was right.
 */
const props = defineProps<{
  question: PublicQuestion
  disabled?: boolean
  /** After marking: the right choice letter(s), and which parts were right. */
  reveal?: { key?: string | Record<string, string> | null, parts?: Record<string, boolean>, correct?: boolean } | null
}>()
const model = defineModel<Given | null>({ default: null })
const { t } = useI18n()

const single = computed({
  get: () => (typeof model.value === 'string' ? model.value : undefined),
  set: (v: string | undefined) => { model.value = v ?? null }
})
const text = computed({
  get: () => (typeof model.value === 'string' ? model.value : ''),
  set: (v: string) => { model.value = v }
})
const partsValue = computed(() => (model.value && typeof model.value === 'object' && !Array.isArray(model.value) ? model.value as Record<string, string> : {}))
function setPart(k: string, v: string | undefined) {
  model.value = { ...partsValue.value, [k]: v ?? '' }
}

const optionItems = computed(() => (props.question.options ?? []).map((o, i) => {
  const letter = LETTERS[i]!
  let ui: Record<string, string> | undefined
  if (props.reveal?.key && typeof props.reveal.key === 'string') {
    if (letter === props.reveal.key) ui = { item: 'ring-2 ring-success bg-success/10 game:border-success game:shadow-[0_3px_0_0_var(--ui-color-success-600)]' }
    else if (letter === single.value) ui = { item: 'ring-2 ring-error bg-error/10 game:border-error game:shadow-[0_3px_0_0_var(--ui-color-error-600)]' }
  }
  return { value: letter, label: o, ui }
}))
const letterItems = computed(() => (props.question.right ?? []).map((_, i) => ({ value: LETTERS[i]!, label: LETTERS[i]! })))
const partColor = (k: string) => (props.reveal?.parts ? (props.reveal.parts[k] ? 'success' : 'error') : 'primary')
const matchKey = (i: number) => (props.reveal?.key && typeof props.reveal.key === 'object' ? props.reveal.key[String(i + 1)] : undefined)
</script>

<template>
  <div class="space-y-5">
    <MathText
      :text="question.stem"
      class="text-lg text-highlighted"
    />

    <URadioGroup
      v-if="question.type === 'single'"
      v-model="single"
      :items="optionItems"
      variant="card"
      :disabled="disabled"
      size="lg"
      :ui="{ fieldset: 'grid gap-3 sm:grid-cols-2', item: 'items-center' }"
      data-testid="options"
    >
      <template #label="{ item }">
        <span class="flex items-center gap-3">
          <UBadge
            :label="item.value"
            variant="soft"
            color="neutral"
            class="font-bold"
          />
          <MathText
            :text="item.label"
            inline
          />
        </span>
      </template>
    </URadioGroup>

    <UFormField
      v-else-if="question.type === 'number' || question.type === 'expression'"
      :hint="question.type === 'expression' ? t('q.exprHint') : t('q.numHint')"
    >
      <UInput
        v-model="text"
        size="xl"
        :disabled="disabled"
        :placeholder="t('q.placeholder')"
        :color="reveal ? (reveal.correct ? 'success' : 'error') : 'primary'"
        :highlight="!!reveal"
        inputmode="text"
        autocomplete="off"
        class="w-full sm:max-w-sm"
        data-testid="answer-input"
      />
    </UFormField>

    <div
      v-else-if="question.type === 'two_part'"
      class="space-y-4"
    >
      <UFormField
        v-for="part in question.parts"
        :key="part.key"
      >
        <template #label>
          <span class="flex items-start gap-2 font-normal text-default">
            <UBadge
              :label="`${part.key})`"
              variant="soft"
              class="mt-0.5 font-bold"
            />
            <MathText
              :text="part.label"
              inline
            />
          </span>
        </template>
        <UInput
          :model-value="partsValue[part.key] ?? ''"
          :disabled="disabled"
          :placeholder="t('q.placeholder')"
          :color="partColor(part.key)"
          :highlight="!!reveal?.parts"
          size="lg"
          autocomplete="off"
          class="mt-2 w-full sm:max-w-sm"
          :data-testid="`part-${part.key}`"
          @update:model-value="v => setPart(part.key, String(v ?? ''))"
        />
      </UFormField>
    </div>

    <div
      v-else-if="question.type === 'matching'"
      class="grid gap-4 lg:grid-cols-[1fr_16rem]"
    >
      <div class="space-y-3">
        <UCard
          v-for="(item, i) in question.left"
          :key="i"
          variant="subtle"
          :ui="{ body: 'p-3 sm:p-4 space-y-3' }"
        >
          <div class="flex items-start gap-2">
            <UBadge
              :label="String(i + 1)"
              class="font-bold"
            />
            <MathText
              :text="item"
              inline
            />
          </div>
          <URadioGroup
            :model-value="partsValue[String(i + 1)]"
            :items="letterItems"
            orientation="horizontal"
            variant="card"
            indicator="hidden"
            :disabled="disabled"
            :color="partColor(String(i + 1))"
            :ui="{ item: 'px-4 py-2 justify-center', label: 'font-bold' }"
            :data-testid="`match-${i + 1}`"
            @update:model-value="v => setPart(String(i + 1), v as string)"
          />
          <p
            v-if="reveal && matchKey(i)"
            class="text-sm text-muted"
          >
            {{ t('q.right') }}: <b>{{ matchKey(i) }}</b>
          </p>
        </UCard>
      </div>
      <UCard :ui="{ body: 'p-3 sm:p-4' }">
        <ul class="space-y-2">
          <li
            v-for="(r, i) in question.right"
            :key="i"
            class="flex items-center gap-2"
          >
            <UBadge
              :label="LETTERS[i]"
              variant="soft"
              color="neutral"
              class="font-bold"
            />
            <MathText
              :text="r"
              inline
            />
          </li>
        </ul>
      </UCard>
    </div>
  </div>
</template>
