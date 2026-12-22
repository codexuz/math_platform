<script setup lang="ts">
/** Writing a word: its picture, the taught word, what it means, and how it sounds. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ lang: TaughtLang, word: ListWord | null, /** What was searched for: the start of a new word. */ start?: string }>()
const emit = defineEmits<{ saved: [key: string], deleted: [key: string], recorded: [] }>()
const attempt = useTry()
const language = computed(() => languageOf(props.lang))
const own = computed(() => (['uz', 'ru', 'en'] as const).filter(l => l !== props.lang))
/** The other taught languages this word is written in already. */
const others = computed(() => Object.keys(props.word?.forms ?? {}).filter(l => l !== props.lang && !['uz', 'ru', 'en'].includes(l) && props.word!.forms[l]))
const blank = () => ({ emoji: '', category: 'other', forms: { uz: '', ru: '', en: '' } as Record<string, string>, article: 'none', reading: '' })
const form = ref(blank())
watch(open, (v) => {
  if (!v) return
  const w = props.word
  const note = w?.notes[props.lang]
  form.value = w ? { emoji: w.emoji, category: w.category, forms: { [props.lang]: '', ...w.forms } as Record<string, string>, article: note?.article ?? 'none', reading: note?.reading ?? '' } : blank()
  if (!w) form.value.forms[props.lang] = props.start?.trim() ?? ''
})
const full = computed(() => !!form.value.emoji.trim() && [...own.value, props.lang].every(l => form.value.forms[l]?.trim()))
const body = () => {
  const { emoji, category, forms, article, reading } = form.value
  const note = { ...(article === 'none' ? {} : { article }), ...(reading.trim() ? { reading: reading.trim() } : {}) }
  return { emoji: emoji.trim(), category, forms: Object.fromEntries(Object.entries(forms).filter(([, f]) => f.trim())), notes: { ...props.word?.notes, [props.lang]: note } }
}
/** The sound belongs to the word as it is saved. */
const same = computed(() => !!props.word && wordText({ forms: form.value.forms as WordForms, notes: { [props.lang]: form.value.article === 'none' ? {} : { article: form.value.article } } }, props.lang) === props.word.say.text)
const saving = ref(false)
async function save() {
  saving.value = true
  const word = props.word
  const key = word
    ? (await attempt(() => $fetch(`/api/admin/words/${word.id}`, { method: 'PUT', body: { key: word.key, ...body() } }))) && word.key
    : (await attempt(() => $fetch<{ keys: string[] }>('/api/admin/words/batch', { method: 'POST', body: { lang: props.lang, words: [{ key: null, word: body() }] } })))?.keys[0]
  saving.value = false
  if (!key) return
  open.value = false
  emit('saved', key)
}
async function remove() {
  if (!props.word || !(await attempt(() => $fetch(`/api/admin/words/${props.word!.id}`, { method: 'DELETE' })))) return
  open.value = false
  emit('deleted', props.word.key)
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="word ? 'Edit word' : 'New word'"
    description="Language courses share it, so a change shows everywhere the word is used."
    :ui="{ content: 'sm:max-w-xl' }"
  >
    <template #body>
      <form
        id="word-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <UFormField
          :label="language.name"
          :class="language.articles || language.reading ? '' : 'sm:col-span-2'"
        >
          <div class="flex gap-2">
            <USelect
              v-if="language.articles"
              v-model="form.article"
              :items="[{ label: 'No article', value: 'none' }, ...language.articles.map(a => ({ label: a, value: a }))]"
              :aria-label="`${language.name} article`"
              class="w-28 shrink-0"
              data-testid="word-article"
            />
            <UInput
              v-model="form.forms[lang]"
              :maxlength="60"
              :dir="language.rtl ? 'rtl' : undefined"
              class="w-full"
              :data-testid="`word-form-${lang}`"
            />
          </div>
        </UFormField>
        <UFormField
          v-if="language.reading"
          :label="language.reading"
          hint="Optional"
        >
          <UInput
            v-model="form.reading"
            :maxlength="80"
            class="w-full"
          />
        </UFormField>
        <BuilderWordSound
          v-if="word && word.forms[lang]"
          :key="word.key"
          :say="word.say"
          :same="same"
          class="sm:col-span-2"
          @changed="emit('recorded')"
        />
        <UFormField label="Picture">
          <BuilderEmojiInput v-model="form.emoji" />
        </UFormField>
        <UFormField label="Group">
          <USelect
            v-model="form.category"
            :items="WORD_GROUPS.map(g => ({ label: GROUP_NAMES[g]!, value: g as string }))"
            class="w-full"
          />
        </UFormField>
        <UFormField
          v-for="l in own"
          :key="l"
          :label="languageOf(l).name"
        >
          <UInput
            v-model="form.forms[l]"
            :maxlength="60"
            class="w-full"
            :data-testid="`word-form-${l}`"
          />
        </UFormField>
        <p
          v-if="others.length"
          class="text-sm text-muted sm:col-span-2"
        >
          Also taught in: {{ others.map(l => `${languageOf(l).name} (${word!.forms[l]})`).join(', ') }}
        </p>
      </form>
    </template>
    <template #footer>
      <UButton
        v-if="word"
        icon="i-lucide-trash-2"
        label="Delete"
        color="error"
        variant="ghost"
        @click="remove"
      />
      <div class="ms-auto flex gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="open = false"
        />
        <UButton
          type="submit"
          form="word-form"
          :label="word ? 'Save word' : 'Add word'"
          :disabled="!full"
          :loading="saving"
          data-testid="save-word"
        />
      </div>
    </template>
  </UModal>
</template>
