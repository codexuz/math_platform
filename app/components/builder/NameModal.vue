<script setup lang="ts">
/**
 * The small window for a level, a unit or a new step: its name, and the one or two things that go
 * with it. It saves by itself and closes with the id of what it saved.
 */
const props = defineProps<{ type: 'level' | 'unit' | 'step', courseId: number, subject: CourseSubject, level?: BuilderLevel, unit?: BuilderUnit, levelId?: number, unitId?: number, kind?: StepKind }>()
const emit = defineEmits<{ close: [id: number | null] }>()
const { fail } = useAdminToast()
const editing = props.type === 'level' ? props.level : props.type === 'unit' ? props.unit : undefined
const title = ref(loc3(editing?.title ?? (props.kind === 'review' ? { uz: 'Takrorlash', ru: 'Повторение', en: 'Review' } : props.kind === 'test' ? { uz: 'Test', ru: 'Тест', en: 'Test' } : null)))
const emoji = ref(props.unit?.emoji ?? '📘')
const chestCoins = ref(props.unit?.chestCoins ?? CHEST_COINS)
const grade = ref(props.level?.grade ?? 0)
/** The grades learners can choose, and the level's own when it is higher. */
const gradeItems = [{ label: 'No grade', value: 0 }, ...[...GRADES, ...(grade.value > MAX_GRADE ? [grade.value] : [])].map(n => ({ label: n > MAX_GRADE ? `Grade ${n} (hidden from learners)` : `Grade ${n}`, value: n }))]
const what = { level: 'level', unit: 'unit', step: STEP_NAMES[props.kind ?? 'lesson'].toLowerCase() }[props.type]
const EXAMPLES: Record<string, [string, string, string]> = { language: ['A1 · Boshlang‘ich', 'Tanishuv', 'Salomlashish'], maths: ['2-sinf', 'Qo‘shish va ayirish', '20 ichida qo‘shish'], general: ['5-sinf', 'O‘simliklar', 'Barg nima uchun kerak'], exam: ['Asosiy', 'Kasrlar', 'Oddiy kasrlar'] }
const example = EXAMPLES[isTaughtLang(props.subject) ? 'language' : props.subject]![{ level: 0, unit: 1, step: 2 }[props.type]]
const busy = ref(false)
async function save() {
  if (!title.value.uz.trim() || !emoji.value.trim()) return
  busy.value = true
  const body = { title: locOut(title.value), ...(props.type === 'unit' ? { emoji: emoji.value, chestCoins: chestCoins.value } : props.type === 'level' ? { grade: grade.value || null } : { unitId: props.unitId, kind: props.kind ?? 'lesson' }) }
  const path = { level: 'levels', unit: 'units', step: 'lessons' }[props.type]
  try {
    const row = editing
      ? await $fetch<{ id: number }>(`/api/admin/${path}/${editing.id}`, { method: 'PUT', body })
      : await $fetch<{ id: number }>(`/api/admin/courses/${props.courseId}/${path}`, { method: 'POST', body: { ...body, ...(props.type === 'unit' ? { levelId: props.levelId } : {}) } })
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
            <BuilderEmojiInput v-model="emoji" />
          </UFormField>
          <BuilderLocField
            v-model="title"
            label="Name"
            required
            autofocus
            :placeholder="example"
            :maxlength="type === 'step' ? 160 : type === 'unit' ? 80 : 60"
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
        <UFormField
          v-if="type === 'level' && (subject === 'maths' || subject === 'general')"
          label="School grade"
          help="Children of this grade start here by themselves."
        >
          <USelect
            v-model="grade"
            :items="gradeItems"
            class="w-44"
          />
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
