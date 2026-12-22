<script setup lang="ts">
/**
 * A whole course's vocabulary from a file, each word with its lesson. The file is read here and laid
 * against the course first: what each lesson gets and what cannot be taken. Saved on "Save" only.
 */
const props = defineProps<{ courseId: number, lang: TaughtLang }>()
const emit = defineEmits<{ close: [saved: boolean] }>()
const { ok, fail } = useAdminToast()
const attempt = useTry()
const language = languageOf(props.lang)
const url = `/api/admin/courses/${props.courseId}/words`
interface Plan extends WordPlan { problemCount: number, ai: boolean }

const { data: course } = useFetch<CourseWords>(url, { lazy: true, server: false, key: `words-${props.courseId}`, getCachedData: () => undefined })
const lessons = computed(() => [{ label: 'Leave them out', value: 0 }, ...(course.value?.lessons ?? []).map(l => ({ label: l.label, value: l.id }))])
const fallback = ref(0)
const rows = shallowRef<FileRow[] | null>(null)
const plan = ref<Plan | null>(null)
const bad = ref('')
const busy = ref<'' | 'read' | 'fill' | 'save'>('')
const sample = (as: WordFile) => attempt(() => saveWordFile(as, `words-${props.lang}`, language.name, wordSample(course.value?.sample ?? []), props.lang))

const send = (apply: boolean) => $fetch<Plan>(url, { method: 'POST', body: { rows: rows.value, lessonId: fallback.value || null, apply } })
async function look() {
  if (!rows.value) return
  plan.value = await attempt(() => send(false)) ?? null
}
async function read(file: File | null | undefined) {
  rows.value = null
  plan.value = null
  bad.value = ''
  if (!file) return
  if (file.size > 5_000_000) {
    bad.value = 'The file is over 5 MB.'
    return
  }
  busy.value = 'read'
  try {
    const found = await readWordFile(file, props.lang)
    if (!found.length) bad.value = 'There is no word in the file.'
    else if (found.length > COURSE_WORDS_MAX) bad.value = `The file has ${found.length} words. Split it: ${COURSE_WORDS_MAX} at most.`
    else {
      rows.value = found
      await look()
    }
  } catch {
    bad.value = 'The file could not be read. Excel (.xlsx), CSV, text and JSON files work.'
  }
  busy.value = ''
}
watch(fallback, async () => {
  busy.value = 'read'
  await look()
  busy.value = ''
})

/** AI writes the translations the file leaves out, some words at a time; then all of it is looked through again. */
const PER_CALL = 50
const filled = ref(0)
async function fill() {
  const todo = [...plan.value!.lacking]
  busy.value = 'fill'
  filled.value = 0
  const next = [...rows.value!]
  try {
    while (todo.length) {
      const part = todo.splice(0, PER_CALL)
      const { words } = await $fetch<{ words: DraftWord[] }>('/api/admin/words/draft', { method: 'POST', timeout: 300_000, body: { lang: props.lang, rows: part.map(i => next[i]) } })
      for (const [k, i] of part.entries()) {
        const w = words[k]?.word
        if (!w) continue
        const note = w.notes[props.lang]
        const own = Object.fromEntries(Object.entries({ uz: w.forms.uz, ru: w.forms.ru, en: w.forms.en, article: note?.article, reading: note?.reading, part: w.part, example: w.example?.[props.lang], group: w.category, emoji: w.emoji }).filter(([, v]) => v))
        next[i] = { ...own, ...next[i]! }
      }
      filled.value += part.length
    }
  } catch (e) {
    fail(e)
  }
  // What was written before a failure is kept.
  rows.value = next
  await look()
  busy.value = ''
}
async function save() {
  busy.value = 'save'
  const r = await attempt(() => send(true))
  busy.value = ''
  if (!r) return
  ok(`${plural(r.add, 'word')} added, ${r.update} updated`)
  emit('close', true)
}
const changes = computed(() => (plan.value ? plan.value.add + plan.value.update : 0))
</script>

<template>
  <UModal
    title="Import vocabulary"
    :description="`The whole course’s ${language.name} words in one file. Each goes to its lesson; a word that is there already is brought up to date.`"
    :dismissible="!busy"
    :close="{ onClick: () => emit('close', false) }"
    :ui="{ content: 'sm:max-w-2xl', footer: 'justify-end' }"
  >
    <template #body>
      <div
        class="space-y-5"
        data-testid="words-import"
      >
        <UFileUpload
          accept=".xlsx,.csv,.tsv,.txt,.json,text/csv,text/plain,application/json"
          icon="i-lucide-file-input"
          label="Choose a file"
          description="Excel, CSV, text or JSON, up to 5 MB"
          class="min-h-32 w-full"
          :preview="false"
          :disabled="!!busy"
          data-testid="words-import-file"
          @update:model-value="f => read(f as File)"
        />
        <div class="space-y-1 text-sm text-muted">
          <p>
            The Lesson column names the lesson: “1.2 Food”, its title or its number alone. In a text file it is a line “# 1.2 Food”, and each line below it is “word - meaning | example”.
          </p>
          <p class="flex flex-wrap items-center gap-x-3">
            Sample files:
            <UButton
              v-for="f in WORD_FILES"
              :key="f"
              :label="WORD_FILE_NAMES[f]"
              variant="link"
              size="sm"
              class="px-0"
              @click="sample(f)"
            />
          </p>
        </div>
        <UFormField label="Words that name no lesson of the course">
          <USelectMenu
            v-model="fallback"
            :items="lessons"
            value-key="value"
            class="w-full sm:w-80"
            :disabled="!!busy"
            data-testid="words-import-lesson"
          />
        </UFormField>

        <p
          v-if="busy === 'read'"
          class="text-sm text-muted"
          role="status"
        >
          Reading the file…
        </p>
        <p
          v-if="bad"
          class="text-sm text-error"
          role="alert"
        >
          {{ bad }}
        </p>

        <div
          v-if="plan"
          class="space-y-4"
          data-testid="words-import-plan"
        >
          <p class="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
            <span><strong class="text-highlighted tabular">{{ plan.add }}</strong> new</span>
            <span><strong class="text-highlighted tabular">{{ plan.update }}</strong> updated</span>
            <span><strong class="text-highlighted tabular">{{ plan.same }}</strong> unchanged</span>
            <span
              v-if="plan.problemCount"
              class="text-error"
            ><strong class="tabular">{{ plan.problemCount }}</strong> left out</span>
          </p>
          <div
            v-if="plan.lacking.length"
            class="flex flex-wrap items-center gap-3 rounded-xl bg-warning/10 p-3 text-sm"
          >
            <p class="min-w-52 flex-1">
              {{ plural(plan.lacking.length, 'new word needs', 'new words need') }} Uzbek, Russian and English before children can learn {{ plan.lacking.length === 1 ? 'it' : 'them' }}.
              <NuxtLink
                v-if="!plan.ai"
                to="/admin/ai"
                class="font-medium text-primary underline"
              >Set up AI</NuxtLink>{{ plan.ai ? '' : ' to have the rest written, or add the columns to the file.' }}
            </p>
            <UButton
              v-if="plan.ai"
              icon="i-lucide-sparkles"
              :label="busy === 'fill' ? `${filled} written…` : 'Fill in with AI'"
              color="neutral"
              variant="outline"
              :loading="busy === 'fill'"
              data-testid="words-import-fill"
              @click="fill"
            />
          </div>
          <ul
            v-if="plan.lessons.length"
            class="max-h-52 divide-y divide-default overflow-y-auto rounded-xl border border-default text-sm"
          >
            <li
              v-for="l in plan.lessons"
              :key="l.id"
              class="flex items-center justify-between gap-3 px-3 py-2"
            >
              <span class="truncate text-highlighted">{{ l.label }}</span>
              <span class="shrink-0 text-muted tabular">{{ [l.add ? `${l.add} new` : '', l.update ? `${l.update} updated` : '', !l.add && !l.update ? 'unchanged' : ''].filter(Boolean).join(', ') }}</span>
            </li>
          </ul>
          <p
            v-if="plan.unmatched.length"
            class="rounded-xl bg-warning/10 p-3 text-sm"
          >
            Not in the course: {{ plan.unmatched.slice(0, 8).join(', ') }}{{ plan.unmatched.length > 8 ? ` and ${plan.unmatched.length - 8} more` : '' }}. {{ fallback ? 'Their words go to the lesson chosen above.' : 'Choose a lesson above for their words, or correct the names in the file.' }}
          </p>
          <details
            v-if="plan.problems.length"
            class="text-sm"
          >
            <summary class="cursor-pointer font-medium text-highlighted">
              What is left out ({{ plan.problemCount }})
            </summary>
            <ul class="mt-2 max-h-44 space-y-1 overflow-y-auto text-muted">
              <li
                v-for="(p, i) in plan.problems"
                :key="i"
              >
                <span class="text-highlighted">{{ p.at }}{{ p.word ? `, ${p.word}` : '' }}:</span> {{ p.text }}
              </li>
            </ul>
          </details>
        </div>
      </div>
    </template>
    <template #footer>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        :disabled="busy === 'save'"
        @click="emit('close', false)"
      />
      <UButton
        :label="changes ? `Save ${plural(changes, 'word')}` : 'Save'"
        :loading="busy === 'save'"
        :disabled="!changes || !!busy"
        data-testid="words-import-save"
        @click="save"
      />
    </template>
  </UModal>
</template>
