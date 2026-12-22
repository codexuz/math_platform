<script setup lang="ts">
/**
 * The words of a block or an exercise: search the shared list and tap to add, paste a list for AI to
 * fill in, or write a new one right here. The language courses share the list, so a word is written once.
 */
export type WordRow = Word & { id: number }
const keys = defineModel<string[]>({ required: true })
const props = defineProps<{ lang: TaughtLang, max: number, /** An AI provider is set up. */ ai: boolean }>()
const { ok } = useAdminToast()
const attempt = useTry()
const { data: words, refresh } = useFetch<WordRow[]>('/api/admin/words', { key: 'builder-words', default: () => [] })
const byKey = computed(() => new Map(words.value.map(w => [w.key, w])))
const search = ref('')
const group = ref('all')
const groups = computed(() => [{ label: 'All groups', value: 'all' }, ...WORD_GROUPS.filter(g => words.value.some(w => w.category === g)).map(g => ({ label: GROUP_NAMES[g] ?? g, value: g as string }))])
const offered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return words.value.filter(w => w.forms[props.lang] && !keys.value.includes(w.key) && (group.value === 'all' || w.category === group.value) && (!q || Object.values(w.forms).some(f => f.toLowerCase().includes(q))))
})
/** The search finds nothing to add because the word is in the list above. */
const chosen = computed(() => !!search.value.trim() && keys.value.some(k => Object.values(byKey.value.get(k)?.forms ?? {}).some(f => f.toLowerCase().includes(search.value.trim().toLowerCase()))))
const add = (key: string) => { if (keys.value.length < props.max) keys.value = [...keys.value, key] }

const form = ref(false)
const editing = ref<WordRow | null>(null)
function edit(w: WordRow | null) {
  editing.value = w
  form.value = true
}
async function saved(key: string) {
  await refresh()
  if (!keys.value.includes(key) && byKey.value.get(key)?.forms[props.lang]) add(key)
  search.value = ''
}
/** A pasted list: known words are found, AI writes the others into the shared list. */
const pasting = ref(false)
const list = ref('')
const busy = ref(false)
async function paste() {
  busy.value = true
  const r = await attempt(() => $fetch<{ keys: string[], added: number, missing: number }>('/api/admin/words/list', { method: 'POST', body: { list: list.value, lang: props.lang } }))
  busy.value = false
  if (!r) return
  await refresh()
  const fresh = r.keys.filter(k => !keys.value.includes(k))
  keys.value = [...keys.value, ...fresh].slice(0, props.max)
  ok([`${plural(fresh.length, 'word')} added`, r.added ? `AI wrote ${r.added}: check them` : '', r.missing ? `${r.missing} left out` : ''].filter(Boolean).join('. '))
  pasting.value = false
  list.value = ''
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
      aria-label="Chosen words"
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
            <span class="block text-xs text-muted">{{ byKey.get(k)?.forms.uz }}</span>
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
        <UButton
          v-if="ai"
          icon="i-lucide-sparkles"
          label="Paste a list"
          color="neutral"
          variant="outline"
          :disabled="keys.length >= max"
          data-testid="paste-words"
          @click="pasting = !pasting"
        />
      </div>
      <form
        v-if="pasting"
        class="mt-3 space-y-2"
        @submit.prevent="paste"
      >
        <UTextarea
          v-model="list"
          :rows="5"
          autofocus
          :placeholder="{ en: 'apple\nbread\nmilk', de: 'der Apfel\ndas Brot\ndie Milch', zh: '苹果\n面包\n牛奶' }[lang]"
          aria-label="Words, one on each line"
          class="w-full"
          :maxlength="6000"
          data-testid="word-list"
        />
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-muted">
            One word on each line. AI adds the translations and pictures of new ones.
          </p>
          <UButton
            type="submit"
            label="Add them"
            :loading="busy"
            :disabled="!list.trim()"
            data-testid="word-list-add"
          />
        </div>
      </form>
      <div class="mt-3 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto">
        <button
          v-for="w in offered"
          :key="w.key"
          type="button"
          class="flex min-h-9 items-center gap-1.5 rounded-lg border border-default bg-default px-2.5 text-sm hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
          :disabled="keys.length >= max"
          :data-testid="`offer-${w.key}`"
          @click="add(w.key)"
        >
          {{ w.emoji }} {{ w.forms[lang] }}
        </button>
        <p
          v-if="!offered.length"
          class="p-2 text-sm text-muted"
        >
          {{ chosen ? 'It is chosen already.' : search.trim() ? 'No such word yet. Write it with “New word”.' : 'All of them are chosen.' }}
        </p>
      </div>
      <p
        v-if="keys.length >= max"
        class="mt-2 text-sm text-muted"
      >
        That is the most it takes: {{ max }} words.
      </p>
    </div>
    <BuilderWordForm
      v-model:open="form"
      :lang="lang"
      :word="editing"
      :start="search"
      @saved="saved"
      @deleted="deleted"
    />
  </div>
</template>
