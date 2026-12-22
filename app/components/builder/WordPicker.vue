<script setup lang="ts">
/**
 * The words of an exercise: search the shared list and tap to add, change a word, or write a new
 * one right here. The list is shared by the language courses, so a word is written once.
 */
export type WordRow = Word & { id: number }
const keys = defineModel<string[]>({ required: true })
const b = useBuilder()
const lang = computed(() => b.data.value.course.subject as TaughtLang)
const { data: words, refresh } = await useFetch<WordRow[]>('/api/admin/words', { key: 'builder-words', default: () => [] })
const MAX = 20
const byKey = computed(() => new Map(words.value.map(w => [w.key, w])))
const search = ref('')
const group = ref('all')
const groups = computed(() => [{ label: 'All groups', value: 'all' }, ...WORD_GROUPS.filter(g => words.value.some(w => w.category === g)).map(g => ({ label: GROUP_NAMES[g] ?? g, value: g as string }))])
const offered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return words.value.filter(w => w.forms[lang.value] && !keys.value.includes(w.key) && (group.value === 'all' || w.category === group.value) && (!q || Object.values(w.forms).some(f => f.toLowerCase().includes(q))))
})
const add = (key: string) => { if (keys.value.length < MAX) keys.value = [...keys.value, key] }

const form = ref(false)
const editing = ref<WordRow | null>(null)
function edit(w: WordRow | null) {
  editing.value = w
  form.value = true
}
async function saved(key: string) {
  await refresh()
  if (!keys.value.includes(key) && byKey.value.get(key)?.forms[lang.value]) add(key)
  search.value = ''
}
async function deleted(key: string) {
  keys.value = keys.value.filter(k => k !== key)
  await refresh()
}
</script>

<template>
  <div class="space-y-4">
    <ul
      v-if="keys.length"
      class="flex flex-wrap gap-2"
      aria-label="Words of this exercise"
    >
      <li
        v-for="k in keys"
        :key="k"
        class="flex items-center rounded-xl border border-primary/40 bg-primary/5"
      >
        <button
          type="button"
          class="flex min-h-11 items-center gap-2 rounded-xl ps-3 text-start focus-visible:outline-2 focus-visible:outline-primary"
          :aria-label="`Edit ${byKey.get(k)?.forms[lang] ?? k}`"
          :disabled="!byKey.get(k)"
          :data-testid="`word-${k}`"
          @click="edit(byKey.get(k)!)"
        >
          <span class="text-xl leading-none">{{ byKey.get(k)?.emoji }}</span>
          <span class="text-sm">
            <span class="block font-semibold text-highlighted">{{ lang === 'de' && byKey.get(k)?.article ? `${byKey.get(k)!.article} ` : '' }}{{ byKey.get(k)?.forms[lang] || k }}</span>
            <span class="block text-xs text-muted">{{ byKey.get(k)?.forms[b.lang.value] }}</span>
          </span>
        </button>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="sm"
          :aria-label="`Remove ${byKey.get(k)?.forms[lang] ?? k}`"
          @click="keys = keys.filter(x => x !== k)"
        />
      </li>
    </ul>
    <div class="rounded-xl bg-elevated/50 p-3">
      <div class="flex flex-wrap gap-2">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Find a word to add"
          aria-label="Find a word to add"
          class="min-w-44 flex-1"
          data-testid="word-search"
        />
        <USelect
          v-model="group"
          :items="groups"
          aria-label="Group"
          class="w-40"
        />
        <UButton
          icon="i-lucide-plus"
          label="New word"
          color="neutral"
          variant="outline"
          data-testid="new-word"
          @click="edit(null)"
        />
      </div>
      <div class="mt-3 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto">
        <button
          v-for="w in offered"
          :key="w.key"
          type="button"
          class="flex min-h-9 items-center gap-1.5 rounded-lg border border-default bg-default px-2.5 text-sm hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
          :disabled="keys.length >= MAX"
          :data-testid="`offer-${w.key}`"
          @click="add(w.key)"
        >
          {{ w.emoji }} {{ w.forms[lang] }}
        </button>
        <p
          v-if="!offered.length"
          class="p-2 text-sm text-muted"
        >
          No such word yet. Write it with “New word”.
        </p>
      </div>
      <p
        v-if="keys.length >= MAX"
        class="mt-2 text-sm text-muted"
      >
        20 words is the most one exercise takes.
      </p>
    </div>
    <BuilderWordForm
      v-model:open="form"
      :word="editing"
      :start="search"
      @saved="saved"
      @deleted="deleted"
    />
  </div>
</template>
