<script setup lang="ts">
/**
 * The words of a block or an exercise: search the shared list and tap to add, bring in many at once
 * from a list or from AI, or write a new one right here. Courses share the list, so a word is written once.
 */
import WordsAdd from '~/components/builder/WordsAdd.vue'

const keys = defineModel<string[]>({ required: true })
const props = defineProps<{ lang: TaughtLang, max: number, /** An AI provider is set up. */ ai: boolean }>()
const { ok } = useAdminToast()
const { speak } = useSpeech()
const { data: words, refresh, status } = useWords(props.lang)
const byKey = computed(() => new Map(words.value.map(w => [w.key, w])))
const search = ref('')
const group = ref('all')
const groups = computed(() => [{ label: 'All groups', value: 'all' }, ...WORD_GROUPS.filter(g => words.value.some(w => w.category === g)).map(g => ({ label: GROUP_NAMES[g] ?? g, value: g as string }))])
const near = (w: ListWord | undefined, q: string) => [w?.forms.uz, w?.forms.ru, w?.forms.en, w?.forms[props.lang]].some(f => f?.toLowerCase().includes(q))
const offered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return words.value.filter(w => w.forms[props.lang] && !keys.value.includes(w.key) && (group.value === 'all' || w.category === group.value) && (!q || near(w, q)))
})
/** The search finds nothing to add because the word is in the list above. */
const chosen = computed(() => !!search.value.trim() && keys.value.some(k => near(byKey.value.get(k), search.value.trim().toLowerCase())))
const add = (key: string) => { if (keys.value.length < props.max) keys.value = [...keys.value, key] }

const form = ref(false)
const editing = ref<ListWord | null>(null)
function edit(w: ListWord | null) {
  editing.value = w
  form.value = true
}
async function saved(key: string) {
  await refresh()
  if (!keys.value.includes(key) && byKey.value.get(key)?.forms[props.lang]) add(key)
  search.value = ''
}
/** Many words at once; the ones that fit are chosen too. */
const adding = useOverlay().create(WordsAdd)
async function addMany(way: 'list' | 'ai') {
  const got = await adding.open({ lang: props.lang, way, ai: props.ai, have: keys.value, room: props.max - keys.value.length }).result
  if (!got?.length) return
  await refresh()
  const fresh = got.filter(k => !keys.value.includes(k))
  keys.value = [...keys.value, ...fresh].slice(0, props.max)
  ok(`${plural(fresh.length, 'word')} added.`)
}
/** New words are recorded in the background: their sound shows here when it is ready. */
let looks = 0
let timer: ReturnType<typeof setTimeout> | undefined
watch([words, keys], () => {
  clearTimeout(timer)
  if (import.meta.server || !keys.value.some(k => byKey.value.get(k) && !byKey.value.get(k)!.say.url)) return
  if (looks++ < 12) timer = setTimeout(refresh, 5000)
})
onBeforeUnmount(() => clearTimeout(timer))
/** The edited word follows the list, so its new recording is the one it plays. */
watch(words, (list) => { if (editing.value) editing.value = list.find(w => w.key === editing.value!.key) ?? null })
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
          <WordPicture
            :image="byKey.get(k)?.image"
            :emoji="byKey.get(k)?.emoji"
            class="size-8 text-2xl"
          />
          <span class="text-sm">
            <span class="block font-semibold text-highlighted">{{ byKey.get(k)?.say.text || (status === 'pending' ? '…' : k) }}</span>
            <span class="block text-xs text-muted">{{ byKey.get(k)?.forms.uz }}</span>
          </span>
        </button>
        <UButton
          v-if="byKey.get(k)?.say.url"
          icon="i-lucide-volume-2"
          color="primary"
          variant="ghost"
          size="sm"
          :aria-label="`Listen to ${byKey.get(k)!.say.text}`"
          @click="speak(byKey.get(k)!.say)"
        />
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
          icon="i-lucide-file-up"
          label="Import"
          color="neutral"
          variant="outline"
          :disabled="keys.length >= max"
          data-testid="import-words"
          @click="addMany('list')"
        />
        <UButton
          icon="i-lucide-sparkles"
          label="Words with AI"
          color="neutral"
          variant="outline"
          :disabled="keys.length >= max"
          data-testid="ai-words"
          @click="addMany('ai')"
        />
      </div>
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
          <WordPicture
            :image="w.image"
            :emoji="w.emoji"
            class="size-6 text-base"
          />{{ w.say.text }}
        </button>
        <p
          v-if="!offered.length"
          class="p-2 text-sm text-muted"
        >
          {{ chosen ? 'It is chosen already.' : search.trim() ? 'No such word yet. Write it with “New word”.' : words.some(w => w.forms[lang]) ? 'All of them are chosen.' : status === 'pending' ? '' : `No ${languageOf(lang).name} words yet. Import a list, let AI write some, or add them one by one.` }}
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
      @recorded="refresh()"
    />
  </div>
</template>
