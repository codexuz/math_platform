<script setup lang="ts">
/**
 * The small window for a unit, a new step or a new mock test: its name, and the one or two things that go
 * with it. It saves by itself and closes with the id of what it saved.
 */
const props = defineProps<{ type: 'unit' | 'step' | 'mock', courseId: number, subject: CourseSubject, unit?: BuilderUnit, unitId?: number, kind?: StepKind }>()
const emit = defineEmits<{ close: [id: number | null] }>()
const { fail } = useAdminToast()
const editing = props.type === 'unit' ? props.unit : undefined
const title = ref(loc3(editing?.title ?? (props.kind === 'review' ? { uz: 'Takrorlash', ru: 'Повторение', en: 'Review' } : props.type === 'mock' ? { uz: 'Mock test', ru: 'Пробный тест', en: 'Mock test' } : props.kind === 'test' ? { uz: 'Test', ru: 'Тест', en: 'Test' } : null)))
const image = ref<string | null>(props.unit?.image ?? null)
const emoji = ref(props.unit?.emoji ?? '')
const chestCoins = ref(props.unit?.chestCoins ?? CHEST_COINS)
const what = { unit: 'unit', mock: 'mock test', step: STEP_NAMES[props.kind ?? 'lesson'].toLowerCase() }[props.type]
const EXAMPLES: Record<string, [string, string]> = { language: ['Tanishuv', 'Salomlashish'], maths: ['Qo‘shish va ayirish', '20 ichida qo‘shish'], general: ['O‘simliklar', 'Barg nima uchun kerak'] }
const example = EXAMPLES[isTaughtLang(props.subject) ? 'language' : props.subject]![{ unit: 0, step: 1, mock: 1 }[props.type]]
const busy = ref(false)
async function save() {
  if (!title.value.uz.trim()) return
  busy.value = true
  const body = { title: locOut(title.value), ...(props.type === 'unit' ? { image: image.value, emoji: emoji.value, chestCoins: chestCoins.value } : props.type === 'mock' ? {} : { unitId: props.unitId, kind: props.kind ?? 'lesson' }) }
  const path = { unit: 'units', step: 'lessons', mock: 'mocks' }[props.type]
  try {
    const row = editing
      ? await $fetch<{ id: number }>(`/api/admin/${path}/${editing.id}`, { method: 'PUT', body })
      : await $fetch<{ id: number }>(`/api/admin/courses/${props.courseId}/${path}`, { method: 'POST', body })
    emit('close', row.id)
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UModal
    :title="editing ? `Edit ${what}` : `New ${what}`"
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <form
        id="builder-name"
        class="space-y-5"
        @submit.prevent="save"
      >
        <div class="flex items-start gap-3">
          <UFormField
            v-if="type === 'unit'"
            label="Picture"
          >
            <BuilderPictureInput
              v-model:image="image"
              v-model:emoji="emoji"
              small
              of="the unit"
            />
          </UFormField>
          <BuilderLocField
            v-model="title"
            label="Name"
            required
            autofocus
            :placeholder="example"
            :maxlength="type === 'unit' ? 80 : 160"
            class="flex-1"
            testid="name"
          />
        </div>
        <UFormField
          v-if="type === 'unit'"
          label="Coins in the chest"
          help="The chest opens when a learner has finished the whole unit."
        >
          <div class="flex items-center gap-3">
            <PathChest
              state="ready"
              :size="52"
            />
            <UInputNumber
              v-model="chestCoins"
              :min="0"
              :max="CHEST_COINS_MAX"
              :step="5"
              class="w-36"
              data-testid="chest-coins"
            />
          </div>
        </UFormField>
      </form>
    </template>
    <template #footer>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close', null)"
      />
      <UButton
        type="submit"
        form="builder-name"
        :label="editing ? 'Save' : 'Add'"
        :loading="busy"
        :disabled="!title.uz.trim()"
        data-testid="name-save"
      />
    </template>
  </UModal>
</template>
