<script setup lang="ts">
/**
 * Many words at once: from a teacher's list (pasted, CSV or Excel) or written by AI on a topic. They
 * are looked through here first; only the ticked ones go into the shared list and the exercise.
 */
const props = defineProps<{ lang: TaughtLang, way: 'list' | 'ai', /** An AI provider is set up. */ ai: boolean, /** Keys chosen already. */ have: string[], room: number }>()
const emit = defineEmits<{ close: [keys: string[] | null] }>()
const { fail } = useAdminToast()
const attempt = useTry()
const language = languageOf(props.lang)
const text = ref('')
const about = ref('')
const count = ref(Math.min(10, props.room))
const busy = ref(false)
interface Row extends DraftWord { on: boolean, id: number }
const rows = ref<Row[] | null>(null)
/** AI was off, so what the list leaves out is for the teacher to write. */
const byHand = ref(false)

const cells = computed(() => toCells(text.value))
const found = computed(() => toRows(cells.value, props.lang))
const COLUMN_NAMES: Record<WordColumn, string> = { word: language.name, article: 'article', reading: language.reading ?? 'reading', uz: 'Uzbek', ru: 'Russian', en: 'English', emoji: 'emoji', group: 'group', example: 'example', related: 'related words', part: 'part of speech' }
const columns = computed(() => guessColumns(cells.value, props.lang).columns.filter(c => c !== null).map(c => COLUMN_NAMES[c]))

/** A file becomes the text of the box, so what was read can be seen and changed. */
async function read(file: File | undefined) {
  if (!file) return
  if (file.size > 5_000_000) return fail({ data: { statusMessage: 'The file is over 5 MB.' } })
  busy.value = true
  try {
    if (/\.xlsx$/i.test(file.name)) {
      const { readSheet } = await import('read-excel-file/browser')
      const sheet = await readSheet(file)
      text.value = sheet.slice(0, 1000).map(r => r.map(c => (c === null ? '' : String(c).replace(/\s+/g, ' '))).join('\t')).join('\n')
    } else if (/\.xls$/i.test(file.name)) {
      fail({ data: { statusMessage: 'This is an old Excel file. Save it as .xlsx or CSV and choose it again.' } })
    } else {
      const bytes = await file.arrayBuffer()
      // Excel saves "CSV" in the Windows alphabet, not UTF-8.
      try { text.value = new TextDecoder('utf-8', { fatal: true }).decode(bytes) } catch { text.value = new TextDecoder('windows-1251').decode(bytes) }
    }
  } catch {
    fail({ data: { statusMessage: 'The file could not be read. Excel (.xlsx), CSV and text files work.' } })
  } finally {
    busy.value = false
  }
}
const over = ref(false)
const picker = useTemplateRef('picker')
function choose(e: Event) {
  const input = e.target as HTMLInputElement
  void read(input.files?.[0])
  input.value = ''
}
function drop(e: DragEvent) {
  over.value = false
  void read(e.dataTransfer?.files[0])
}

const lacks = (r: DraftWord) => !r.known && !(r.word.forms.uz && r.word.forms.ru && r.word.forms.en && r.word.forms[props.lang])
async function draft() {
  busy.value = true
  const body = props.way === 'ai' ? { lang: props.lang, about: about.value, count: count.value, have: props.have } : { lang: props.lang, rows: found.value.slice(0, WORDS_AT_ONCE) }
  const r = await attempt(() => $fetch<{ words: DraftWord[], ai: boolean }>('/api/admin/words/draft', { method: 'POST', body, timeout: 300_000 }))
  busy.value = false
  if (!r) return
  byHand.value = !r.ai
  let left = props.room
  rows.value = r.words.filter(w => !w.key || !props.have.includes(w.key)).map(w => ({ ...w, id: formKey(), on: left-- > 0 }))
}
const picked = computed(() => rows.value?.filter(r => r.on) ?? [])
const missing = computed(() => picked.value.filter(lacks).length)
async function add() {
  busy.value = true
  const words = picked.value.map(({ key, word }) => {
    const note = word.notes[props.lang]
    return { key, word: { ...word, notes: { ...word.notes, [props.lang]: { ...(note?.article ? { article: note.article } : {}), ...(note?.reading ? { reading: note.reading } : {}), ...(note?.related ? { related: note.related } : {}) } } } }
  })
  const r = await attempt(() => $fetch<{ keys: string[] }>('/api/admin/words/batch', { method: 'POST', body: { lang: props.lang, words } }))
  busy.value = false
  if (r) emit('close', r.keys)
}
const note = (r: Row) => (r.word.notes[props.lang] ??= {})
const setArticle = (r: Row, v: string) => { note(r).article = v === 'none' ? undefined : v }
const FIELDS = (['uz', 'ru', 'en'] as const).filter(l => l !== props.lang)
const EXAMPLES: Record<string, string> = { en: 'apple\tolma\nbread\tnon\nmilk\tsut', de: 'der Apfel\tolma\ndas Brot\tnon\ndie Milch\tsut', zh: '苹果\tpíngguǒ\tolma\n面包\tmiànbāo\tnon', ru: 'яблоко\tolma\nхлеб\tnon\nмолоко\tsut' }
const ready = computed(() => (props.way === 'ai' ? props.ai && about.value.trim().length > 1 : found.value.length > 0))
</script>

<template>
  <UModal
    :title="rows ? 'Check the words' : way === 'ai' ? 'Words with AI' : 'Import words'"
    :description="rows ? `Tick the ones to add. A word that is in the shared list already is used from there.` : way === 'ai' ? `AI writes ${language.name} words with translations and examples. Read them and add pictures here.` : 'From Excel, Google Sheets or any list. What the list leaves out, AI fills in.'"
    :dismissible="false"
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ content: rows ? 'sm:max-w-4xl' : 'sm:max-w-xl' }"
  >
    <template #body>
      <div
        v-if="!rows && way === 'ai' && !ai"
        class="space-y-4"
      >
        <p>AI is off. Choose a provider and enter its key first.</p>
        <UButton
          label="Set up AI"
          to="/admin/ai"
          icon="i-lucide-settings"
        />
      </div>
      <div
        v-else-if="!rows && way === 'ai'"
        class="space-y-5"
      >
        <UFormField
          label="Topic or text"
          help="Or paste a text or a dialogue, and AI picks the words to learn from it."
        >
          <UTextarea
            v-model="about"
            :rows="4"
            :maxrows="12"
            autoresize
            autofocus
            :maxlength="6000"
            placeholder="Fruit and vegetables at the market"
            class="w-full"
            data-testid="words-about"
          />
        </UFormField>
        <UFormField label="How many">
          <UInputNumber
            v-model="count"
            :min="1"
            :max="Math.min(30, room)"
            class="w-36"
            data-testid="words-count"
          />
        </UFormField>
      </div>
      <div
        v-else-if="!rows"
        class="space-y-3"
        @dragover.prevent="over = true"
        @dragleave="over = false"
        @drop.prevent="drop"
      >
        <UTextarea
          v-model="text"
          :rows="9"
          :placeholder="EXAMPLES[lang] ?? 'One word on each line'"
          aria-label="Words, one on each line"
          class="w-full"
          :class="over ? 'rounded-xl outline-2 outline-primary' : ''"
          :ui="{ base: 'whitespace-pre overflow-x-auto' }"
          :dir="language.rtl ? 'rtl' : undefined"
          :maxlength="60000"
          data-testid="words-text"
        />
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <UButton
            icon="i-lucide-file-spreadsheet"
            label="Choose a file"
            color="neutral"
            variant="outline"
            :loading="busy && !found.length"
            @click="picker?.click()"
          />
          <input
            ref="picker"
            type="file"
            accept=".xlsx,.csv,.tsv,.txt,text/csv,text/plain"
            class="hidden"
            data-testid="words-file"
            @change="choose"
          >
          <p
            class="min-w-52 flex-1 text-sm text-muted"
            data-testid="words-found"
          >
            <template v-if="found.length">
              {{ plural(found.length, 'word') }} found. Columns: {{ columns.join(', ') }}.{{ found.length > WORDS_AT_ONCE ? ` The first ${WORDS_AT_ONCE} are taken; import the rest after them.` : '' }}
            </template>
            <template v-else>
              One word on each line. Columns next to it can hold the {{ [...(language.articles ? ['article'] : []), ...(language.reading ? [language.reading.toLowerCase()] : []), 'translations'].join(', ') }} and an example.
            </template>
          </p>
        </div>
      </div>

      <div v-else>
        <p
          v-if="byHand && rows.some(lacks)"
          class="mb-3 rounded-xl bg-warning/10 p-3 text-sm"
        >
          AI is off, so the empty fields are for you to fill in. <NuxtLink
            to="/admin/ai"
            class="font-medium text-primary underline"
          >Set up AI</NuxtLink> and it does this for you.
        </p>
        <p
          v-if="!rows.length"
          class="py-6 text-center text-muted"
        >
          All of these are chosen already.
        </p>
        <ul class="divide-y divide-default">
          <li
            v-for="r in rows"
            :key="r.id"
            class="flex gap-3 py-2.5"
            :class="[r.on ? '' : 'opacity-60', r.known ? 'items-center' : 'items-start']"
            data-testid="word-row"
          >
            <UCheckbox
              v-model="r.on"
              :aria-label="`Add ${r.word.forms[lang]}`"
              :disabled="!r.on && picked.length >= room"
              :class="r.known ? '' : 'mt-2.5'"
            />
            <template v-if="r.known">
              <WordPicture
                :image="r.word.image"
                :emoji="r.word.emoji"
                class="size-10 text-2xl"
              />
              <p class="min-w-0 flex-1 text-sm">
                <span
                  class="font-semibold text-highlighted"
                  :lang="lang"
                >{{ wordText(r.word, lang) }}</span>
                <span class="ms-2 text-muted">{{ FIELDS.map(l => r.word.forms[l]).join(', ') }}</span>
              </p>
              <UBadge
                label="In the list"
                color="neutral"
                variant="soft"
              />
            </template>
            <template v-else>
              <BuilderPictureInput
                v-model:image="r.word.image"
                v-model:emoji="r.word.emoji"
                small
                :of="r.word.forms[lang]"
              />
              <div class="grid flex-1 grid-cols-2 gap-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
                <div class="col-span-2 flex gap-1.5 lg:col-span-1">
                  <USelect
                    v-if="language.articles"
                    :model-value="note(r).article ?? 'none'"
                    :items="[{ label: '–', value: 'none' }, ...language.articles.map(a => ({ label: a, value: a }))]"
                    :aria-label="`Article of ${r.word.forms[lang]}`"
                    class="w-21 shrink-0"
                    @update:model-value="v => setArticle(r, v)"
                  />
                  <UInput
                    v-model="r.word.forms[lang]"
                    :aria-label="language.name"
                    :maxlength="60"
                    :dir="language.rtl ? 'rtl' : undefined"
                    class="min-w-0 flex-1 font-semibold"
                  />
                  <UInput
                    v-if="language.reading"
                    v-model="note(r).reading"
                    :aria-label="language.reading"
                    :placeholder="language.reading"
                    :maxlength="80"
                    class="min-w-0 flex-1"
                  />
                </div>
                <UInput
                  v-for="l in FIELDS"
                  :key="l"
                  v-model="r.word.forms[l]"
                  :aria-label="languageOf(l).name"
                  :placeholder="languageOf(l).name"
                  :maxlength="60"
                  :color="r.word.forms[l] ? undefined : 'warning'"
                  :highlight="!r.word.forms[l]"
                />
                <p
                  v-if="r.word.example?.[lang]"
                  class="col-span-2 text-sm text-muted lg:col-span-4"
                  :lang="lang"
                >
                  {{ r.word.example[lang] }}
                </p>
              </div>
            </template>
          </li>
        </ul>
      </div>
    </template>
    <template #footer>
      <UButton
        v-if="rows"
        icon="i-lucide-arrow-left"
        label="Back"
        color="neutral"
        variant="ghost"
        :disabled="busy"
        @click="rows = null"
      />
      <p
        v-if="rows"
        class="text-sm text-muted"
        role="status"
      >
        {{ missing ? `${plural(missing, 'word needs', 'words need')} a picture or a translation.` : rows.length > room ? `It takes ${plural(room, 'more word', 'more words')}.` : '' }}
      </p>
      <div class="ms-auto flex gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          :disabled="busy"
          @click="emit('close', null)"
        />
        <UButton
          v-if="!rows"
          :icon="way === 'ai' ? 'i-lucide-sparkles' : undefined"
          :label="way === 'ai' ? (busy ? 'Writing…' : 'Write them') : busy ? 'Reading…' : 'Next'"
          :loading="busy"
          :disabled="!ready"
          data-testid="words-draft"
          @click="draft"
        />
        <UButton
          v-else
          :label="`Add ${plural(picked.length, 'word')}`"
          :loading="busy"
          :disabled="!picked.length || missing > 0"
          data-testid="words-add"
          @click="add"
        />
      </div>
    </template>
  </UModal>
</template>
