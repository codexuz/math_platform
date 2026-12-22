<script setup lang="ts">
/** A new course, or the settings of one. Closes with its id, and whether AI should plan it. */
const props = defineProps<{ course?: BuilderCourse, /** It has lessons: the subject stays. */ fixed?: boolean }>()
const emit = defineEmits<{ close: [{ id: number, ai: boolean } | null] }>()
const { fail } = useAdminToast()
const c = props.course
const title = ref(loc3(c?.title))
const description = ref(loc3(c?.description))
type Kind = 'language' | 'maths' | 'general' | 'exam'
const KINDS: { value: Kind, label: string, about: string, icon: string }[] = [
  { value: 'language', label: 'A language', about: 'Words with pictures and sound, sentences', icon: 'i-lucide-languages' },
  { value: 'maths', label: 'Maths', about: 'Number games and questions', icon: 'i-lucide-calculator' },
  { value: 'general', label: 'Another subject', about: 'Biology, history, coding… Matching, sorting, questions', icon: 'i-lucide-book-open' },
  // Offered while exam preparation is on, and for a course that already is one.
  ...(EXAM_PREP || c?.subject === 'exam' ? [{ value: 'exam' as const, label: 'Exam prep', about: EXAM_PREP ? 'For the entrance exams of special schools' : 'Switched off: learners do not see it', icon: 'i-lucide-graduation-cap' }] : [])
]
const kind = ref<Kind>(!c ? 'language' : isTaughtLang(c.subject) ? 'language' : c.subject as Kind)
const lang = ref(c && isTaughtLang(c.subject) ? c.subject : 'en')
const subject = computed((): CourseSubject => (kind.value === 'language' ? lang.value : kind.value))
/** The picture chosen for the course; empty takes the usual one of its subject. */
const picture = ref(c?.emoji ?? '')
const shown = computed({ get: () => courseEmoji({ subject: subject.value, emoji: picture.value }), set: (v) => { picture.value = v } })
const PLACES: Record<Kind, string> = { language: 'Koreys tili', maths: 'Matematika', general: 'Biologiya', exam: 'Prezident maktabiga tayyorlov' }
const form = reactive({ premium: c?.premium ?? false, sequential: c?.sequential ?? true, lessonCoins: c?.lessonCoins ?? LEVEL_COINS, completionCoins: c?.completionCoins ?? 0, exams: [...(c?.exams ?? ['pm', 'ax', 'mu'])] })
const EXAMS = [{ label: 'Presidential schools', value: 'pm' }, { label: 'Al-Khwarizmi', value: 'ax' }, { label: 'Mirzo Ulugbek', value: 'mu' }]
const problem = computed(() => (title.value.uz.trim().length < 2 ? 'name' : kind.value === 'exam' && !form.exams.length ? 'exams' : null))
const busy = ref<'ai' | 'own' | null>(null)
async function save(how: 'ai' | 'own') {
  if (problem.value) return
  busy.value = how
  const text = { title: locOut(title.value), description: locOpt(description.value) }
  try {
    const { id } = c
      ? await $fetch<{ id: number }>(`/api/admin/courses/${c.id}`, { method: 'PUT', body: { ...text, ...form, subject: subject.value, emoji: picture.value || null, coverUrl: c.coverUrl, status: c.status, position: c.position } })
      : await $fetch<{ id: number }>('/api/admin/courses', { method: 'POST', body: { title: text.title, subject: subject.value, emoji: picture.value || null } })
    emit('close', { id, ai: how === 'ai' })
  } catch (e) {
    fail(e)
  } finally {
    busy.value = null
  }
}
</script>

<template>
  <UModal
    :title="course ? 'Edit course' : 'New course'"
    :description="course ? undefined : 'It stays a draft until you publish it.'"
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ footer: 'justify-end flex-wrap' }"
  >
    <template #body>
      <form
        class="space-y-5"
        @submit.prevent="save('own')"
      >
        <fieldset :disabled="fixed">
          <legend class="mb-1.5 text-sm font-medium text-highlighted">
            What it teaches
          </legend>
          <div class="grid gap-2 sm:grid-cols-2">
            <label
              v-for="k in KINDS"
              :key="k.value"
              class="flex gap-3 rounded-xl border p-3 has-focus-visible:outline-2 has-focus-visible:outline-primary"
              :class="[kind === k.value ? 'border-primary bg-primary/5' : 'border-default', fixed ? (kind === k.value ? '' : 'opacity-50') : 'cursor-pointer hover:border-primary/50']"
            >
              <input
                v-model="kind"
                type="radio"
                name="course-kind"
                :value="k.value"
                class="sr-only"
                :data-testid="`kind-${k.value}`"
              >
              <UIcon
                :name="k.icon"
                class="mt-0.5 size-5 shrink-0"
                :class="kind === k.value ? 'text-primary' : 'text-muted'"
              />
              <span>
                <span class="block text-sm font-semibold text-highlighted">{{ k.label }}</span>
                <span class="block text-xs text-muted">{{ k.about }}</span>
              </span>
            </label>
          </div>
          <p
            v-if="fixed"
            class="mt-2 text-sm text-muted"
          >
            It decides which exercises lessons can have, so it stays once there are lessons.
          </p>
        </fieldset>
        <UFormField
          v-if="kind === 'language'"
          label="Language"
        >
          <USelectMenu
            v-model="lang"
            :items="LANGUAGE_ITEMS"
            value-key="value"
            :disabled="fixed"
            :search-input="{ placeholder: 'Find a language' }"
            class="w-64"
            data-testid="course-language"
          >
            <template #leading>
              {{ languageOf(lang).flag }}
            </template>
            <template #item-leading="{ item }">
              {{ item.flag }}
            </template>
          </USelectMenu>
        </UFormField>
        <div class="flex items-start gap-3">
          <UFormField label="Picture">
            <BuilderEmojiInput v-model="shown" />
          </UFormField>
          <BuilderLocField
            v-model="title"
            label="Name"
            required
            :placeholder="PLACES[kind]"
            :maxlength="120"
            testid="course-title"
            class="flex-1"
          />
        </div>
        <BuilderLocField
          v-if="course"
          v-model="description"
          label="Description"
          multiline
          :maxlength="500"
        />
        <template v-if="course">
          <UFormField
            v-if="kind === 'exam'"
            label="For learners preparing for"
            :error="form.exams.length ? undefined : 'Choose at least one.'"
          >
            <UCheckboxGroup
              v-model="form.exams"
              :items="EXAMS"
            />
          </UFormField>
          <USwitch
            v-model="form.sequential"
            label="One after another"
            description="A lesson opens once the one before it is done. Off: learners pick any."
            data-testid="course-sequential"
          />
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Coins for a lesson"
              help="Once for each lesson, when it is done."
            >
              <UInputNumber
                v-model="form.lessonCoins"
                :min="0"
                :max="CHEST_COINS_MAX"
                class="w-full"
                data-testid="lesson-coins"
              />
            </UFormField>
            <UFormField
              label="Coins for the whole course"
              help="When every lesson is done."
            >
              <UInputNumber
                v-model="form.completionCoins"
                :min="0"
                :max="1000"
                :step="10"
                class="w-full"
                data-testid="completion-coins"
              />
            </UFormField>
          </div>
          <USwitch
            v-model="form.premium"
            label="Premium course"
            description="Only learners with a subscription can open it."
          />
        </template>
      </form>
    </template>
    <template #footer>
      <template v-if="course">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="emit('close', null)"
        />
        <UButton
          label="Save"
          :loading="!!busy"
          :disabled="!!problem"
          data-testid="course-save"
          @click="save('own')"
        />
      </template>
      <template v-else>
        <UButton
          icon="i-lucide-sparkles"
          label="Plan it with AI"
          color="neutral"
          variant="outline"
          :loading="busy === 'ai'"
          :disabled="!!problem || !!busy"
          data-testid="create-ai"
          @click="save('ai')"
        />
        <UButton
          label="Create"
          :loading="busy === 'own'"
          :disabled="!!problem || !!busy"
          data-testid="create-own"
          @click="save('own')"
        />
      </template>
    </template>
  </UModal>
</template>
