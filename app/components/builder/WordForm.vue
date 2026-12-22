<script setup lang="ts">
/** Writing a word: its picture and its form in every language. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ word: (Word & { id: number }) | null, /** What was searched for: the start of a new word. */ start?: string }>()
const emit = defineEmits<{ saved: [key: string], deleted: [key: string] }>()
const b = useBuilder()
const lang = computed(() => b.data.value.course.subject as TaughtLang)
const LANGS = [{ key: 'uz', label: 'Uzbek' }, { key: 'ru', label: 'Russian' }, { key: 'en', label: 'English' }, { key: 'de', label: 'German' }, { key: 'zh', label: 'Chinese' }] as const
const blank = () => ({ emoji: '', category: 'other', forms: { uz: '', ru: '', en: '', de: '', zh: '' }, article: 'none', pinyin: '' })
const form = ref(blank())
watch(open, (v) => {
  if (!v) return
  const w = props.word
  form.value = w ? { emoji: w.emoji, category: w.category, forms: { ...w.forms }, article: w.article ?? 'none', pinyin: w.pinyin ?? '' } : blank()
  if (!w && props.start) form.value.forms[lang.value] = props.start.trim()
})
const needed = (k: string) => ['uz', 'ru', 'en', lang.value].includes(k)
const full = computed(() => !!form.value.emoji.trim() && LANGS.every(l => !needed(l.key) || form.value.forms[l.key].trim()) && /[a-z0-9]/i.test(form.value.forms.en))
const saving = ref(false)
async function save() {
  const f = form.value
  saving.value = true
  // A new word is named after its English form; the name stays, since lessons use it.
  const key = props.word?.key ?? f.forms.en.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  const body = { key, category: f.category, emoji: f.emoji.trim(), forms: f.forms, article: f.article === 'none' || !f.forms.de.trim() ? null : f.article, pinyin: f.pinyin.trim() || null }
  const done = await b.act(() => $fetch(props.word ? `/api/admin/words/${props.word.id}` : '/api/admin/words', { method: props.word ? 'PUT' : 'POST', body }))
  saving.value = false
  if (!done) return
  open.value = false
  emit('saved', key)
}
async function remove() {
  if (!props.word || !(await b.act(() => $fetch(`/api/admin/words/${props.word!.id}`, { method: 'DELETE' })))) return
  open.value = false
  emit('deleted', props.word.key)
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="word ? 'Edit word' : 'New word'"
    description="Every language course shares it, so a change shows everywhere the word is used."
  >
    <template #body>
      <form
        id="word-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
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
        <template
          v-for="l in LANGS"
          :key="l.key"
        >
          <UFormField
            :label="l.label"
            :hint="needed(l.key) ? undefined : 'Optional'"
          >
            <UInput
              v-model="form.forms[l.key]"
              :maxlength="l.key === 'zh' ? 30 : 60"
              class="w-full"
              :data-testid="`word-form-${l.key}`"
            />
          </UFormField>
          <UFormField
            v-if="l.key === 'de'"
            label="German article"
          >
            <USelect
              v-model="form.article"
              :items="[{ label: 'None', value: 'none' }, { label: 'der', value: 'der' }, { label: 'die', value: 'die' }, { label: 'das', value: 'das' }]"
              class="w-full"
            />
          </UFormField>
          <UFormField
            v-if="l.key === 'zh'"
            label="Pinyin"
          >
            <UInput
              v-model="form.pinyin"
              :maxlength="60"
              class="w-full"
            />
          </UFormField>
        </template>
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
