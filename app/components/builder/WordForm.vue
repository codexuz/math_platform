<script setup lang="ts">
/** Writing a word: the taught word, its picture, what it means, an example, and how it sounds. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ lang: TaughtLang, word: ListWord | null, /** What was searched for: the start of a new word. */ start?: string }>()
const emit = defineEmits<{ saved: [key: string], deleted: [key: string], recorded: [] }>()
const attempt = useTry()
const language = computed(() => languageOf(props.lang))
const own = computed(() => (['uz', 'ru', 'en'] as const).filter(l => l !== props.lang))
/** The other taught languages this word is written in already. */
const others = computed(() => Object.keys(props.word?.forms ?? {}).filter(l => l !== props.lang && !['uz', 'ru', 'en'].includes(l) && props.word!.forms[l]))
const blank = () => ({ image: null as string | null, emoji: '', part: 'none' as WordPart | 'none', example: {} as Record<string, string>, related: '', hint: {} as Record<string, string>, category: 'other', forms: { uz: '', ru: '', en: '' } as Record<string, string>, article: 'none', reading: '' })
const form = ref(blank())
watch(open, (v) => {
  if (!v) return
  const w = props.word
  const note = w?.notes[props.lang]
  form.value = w ? { image: w.image ?? null, emoji: w.emoji, part: w.part ?? 'none', example: { ...w.example } as Record<string, string>, related: note?.related ?? '', hint: { ...note?.hint } as Record<string, string>, category: w.category, forms: { [props.lang]: '', ...w.forms } as Record<string, string>, article: note?.article ?? 'none', reading: note?.reading ?? '' } : blank()
  if (!w) form.value.forms[props.lang] = props.start?.trim() ?? ''
})
const full = computed(() => [...own.value, props.lang].every(l => form.value.forms[l]?.trim()))
const body = () => {
  const { image, emoji, part, example, related, hint, category, forms, article, reading } = form.value
  const note = { ...(article === 'none' ? {} : { article }), ...(reading.trim() ? { reading: reading.trim() } : {}), ...(related.trim() ? { related: related.trim() } : {}), ...(Object.values(hint).some(h => h.trim()) ? { hint } : {}) }
  return { image, emoji: emoji.trim(), part: part === 'none' ? null : part, example, category, forms: Object.fromEntries(Object.entries(forms).filter(([, f]) => f.trim())), notes: { ...props.word?.notes, [props.lang]: note } }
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
          required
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
        <UFormField
          label="Picture"
          class="sm:col-span-2"
        >
          <BuilderPictureInput
            v-model:image="form.image"
            v-model:emoji="form.emoji"
          />
        </UFormField>
        <UFormField
          v-for="l in own"
          :key="l"
          :label="languageOf(l).name"
          required
        >
          <UInput
            v-model="form.forms[l]"
            :maxlength="60"
            class="w-full"
            :data-testid="`word-form-${l}`"
          />
        </UFormField>
        <UFormField label="Part of speech">
          <USelect
            v-model="form.part"
            :items="[{ label: 'Not said', value: 'none' }, ...WORD_PARTS.map(p => ({ label: PART_NAMES[p], value: p }))]"
            class="w-full"
            data-testid="word-part"
          />
        </UFormField>
        <UFormField label="Group">
          <USelect
            v-model="form.category"
            :items="WORD_GROUPS.map(g => ({ label: GROUP_NAMES[g]!, value: g as string }))"
            class="w-full"
          />
        </UFormField>
        <UFormField
          label="Example sentence"
          hint="Optional"
          class="sm:col-span-2"
        >
          <div class="grid gap-2 sm:grid-cols-2">
            <UInput
              v-for="l in [lang, ...own]"
              :key="l"
              v-model="form.example[l]"
              :placeholder="l === lang ? `A sentence in ${language.name}` : `The same in ${languageOf(l).name}`"
              :aria-label="l === lang ? `Example in ${language.name}` : `Example in ${languageOf(l).name}`"
              :dir="languageOf(l).rtl ? 'rtl' : undefined"
              :maxlength="200"
              :class="l === lang ? 'sm:col-span-2' : ''"
              :data-testid="`word-example-${l}`"
            />
          </div>
        </UFormField>
        <UFormField
          label="Related words"
          hint="Optional"
          help="The past form, the plural, the opposite: went, gone."
          class="sm:col-span-2"
        >
          <UInput
            v-model="form.related"
            :maxlength="200"
            class="w-full"
          />
        </UFormField>
        <UFormField
          label="How to remember it"
          hint="Optional"
          help="A picture in the mind, a word that sounds alike, the parts of the word. Learners see it on the card."
          class="sm:col-span-2"
        >
          <div class="grid gap-2">
            <UTextarea
              v-for="l in own"
              :key="l"
              v-model="form.hint[l]"
              :placeholder="`In ${languageOf(l).name}`"
              :aria-label="`How to remember it, in ${languageOf(l).name}`"
              :maxlength="300"
              :rows="2"
              autoresize
              class="w-full"
              :data-testid="`word-hint-${l}`"
            />
          </div>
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
