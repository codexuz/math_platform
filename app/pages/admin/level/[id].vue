<script setup lang="ts">
/**
 * A game level: its name, its unit and what it practises. The app makes the rounds from that, so the
 * page also shows a sample of them as they would come out now.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { ok, fail } = useAdminToast()

interface Loaded {
  units: { id: number, title: string }[]
  lesson: { id: number, unitId: number, kind: 'topic' | 'game', game: GameSpec | null, title: Localized, premium: boolean, status: 'draft' | 'published' }
  course: { id: number, slug: string, title: string, subject: CourseSubject }
}
const { data, error, refresh } = await useFetch<Loaded>(() => `/api/admin/lessons/${id.value}`)
if (error.value) throw createError({ statusCode: 404, statusMessage: 'No such level' })
if (data.value?.lesson.kind === 'topic') await navigateTo(`/admin/lesson/${id.value}`, { replace: true })
useSeoMeta({ title: () => `${data.value?.lesson.title.uz ?? 'Level'} · Admin`, robots: 'noindex' })

const LANGS: { key: Lang3, label: string }[] = [{ key: 'uz', label: 'O‘zbekcha' }, { key: 'ru', label: 'Русский' }, { key: 'en', label: 'English' }]
const subject = computed(() => data.value?.course.subject ?? 'maths')
const taught = computed(() => (isTaughtLang(subject.value) ? subject.value : null))
const { data: words } = await useFetch<Word[]>('/api/admin/words', { immediate: !!taught.value, default: () => [] })

type Kind = GameSpec['type']
interface SentenceForm { key: number, text: string, sub: string, meaning: Loc3 }
/** Every kind of spec side by side, so changing the kind and back loses nothing. */
const blank = () => ({
  title: loc3(null), unitId: 0, premium: false, status: 'draft' as 'draft' | 'published', type: 'mix' as Kind,
  skill: 'numbers' as MathsSkill, mathsGames: ['build'] as GameKind[], max: 20, tables: [2, 5, 10] as number[], dens: [2, 4] as number[],
  words: [] as string[], wordGames: ['pairs', 'catch'] as GameKind[], sortBy: 'category' as 'category' | 'article',
  sentences: [] as SentenceForm[]
})
const form = ref(blank())
const snapshot = ref('')
const state = () => JSON.stringify(form.value)
function fill() {
  const l = data.value?.lesson
  if (!l) return
  resetFormKeys()
  const f = blank()
  Object.assign(f, { title: loc3(l.title), unitId: l.unitId, premium: l.premium, status: l.status, type: l.game?.type ?? 'mix' })
  const g = l.game
  if (g?.type === 'maths') Object.assign(f, { skill: g.skill, mathsGames: [...g.games], max: g.max ?? f.max, tables: [...(g.tables ?? f.tables)], dens: [...(g.dens ?? f.dens)] })
  if (g?.type === 'words') Object.assign(f, { words: [...g.words], wordGames: [...g.games], sortBy: g.sortBy ?? 'category' })
  if (g?.type === 'sentences') f.sentences = g.items.map(s => ({ key: formKey(), text: s.text, sub: s.sub ?? '', meaning: loc3(s.meaning) }))
  form.value = f
  snapshot.value = state()
}
fill()
const dirty = computed(() => snapshot.value !== state())
onBeforeRouteLeave(() => (dirty.value ? window.confirm('Leave without saving your changes?') : true))

const kinds = computed(() => [
  ...(taught.value
    ? [{ value: 'words' as Kind, label: 'Words', description: 'New words are met first, then played with.' }, { value: 'sentences' as Kind, label: 'Sentences', description: 'Put the words of a sentence in order.' }]
    : [{ value: 'maths' as Kind, label: 'Maths skill', description: 'Numbers are new in every game.' }]),
  { value: 'mix' as Kind, label: 'Checkpoint', description: 'Rounds from this unit’s other levels.' }
])

// Maths.
const skills = MATHS_SKILLS.map(value => ({ value, label: SKILL_NAMES[value] }))
const NUMBERS = Array.from({ length: 11 }, (_, i) => i + 2)
const usesMax = computed(() => ['numbers', 'add', 'subtract'].includes(form.value.skill))
const usesTables = computed(() => ['multiply', 'divide'].includes(form.value.skill))
const games = computed(() => (form.value.type === 'words' ? WORD_GAMES : SKILL_GAMES[form.value.skill]).map(value => ({ value, label: GAME_NAMES[value] })))
watch(() => form.value.skill, (skill) => {
  const kept = form.value.mathsGames.filter(g => SKILL_GAMES[skill].includes(g))
  form.value.mathsGames = kept.length ? kept : [SKILL_GAMES[skill][0]!]
})
function toggle(list: number[], n: number) {
  const i = list.indexOf(n)
  if (i < 0) list.push(n)
  else list.splice(i, 1)
  list.sort((a, b) => a - b)
}

// Words of this language, by group.
const search = ref('')
const groups = computed(() => {
  const lang = taught.value
  if (!lang) return []
  const q = search.value.trim().toLowerCase()
  const list = words.value.filter(w => w.forms[lang] && (!q || [w.key, w.category, ...Object.values(w.forms)].some(x => x.toLowerCase().includes(q))))
  return [...new Set(list.map(w => w.category))].map(name => ({ name, words: list.filter(w => w.category === name) }))
})
const picked = (key: string) => form.value.words.includes(key)
function pick(key: string) {
  form.value.words = picked(key) ? form.value.words.filter(k => k !== key) : [...form.value.words, key]
}

const addSentence = () => form.value.sentences.push({ key: formKey(), text: '', sub: '', meaning: loc3(null) })

/** The spec as the API takes it, or what is missing. */
const out = computed<{ game: GameSpec } | { error: string }>(() => {
  const f = form.value
  switch (f.type) {
    case 'mix': return { game: { type: 'mix' } }
    case 'maths':
      if (!f.mathsGames.length) return { error: 'Choose at least one game.' }
      if (usesTables.value && !f.tables.length) return { error: 'Choose at least one times table.' }
      if (f.skill === 'fractions' && !f.dens.length) return { error: 'Choose at least one denominator.' }
      return { game: { type: 'maths', skill: f.skill, games: f.mathsGames, ...(usesMax.value ? { max: Number(f.max) } : usesTables.value ? { tables: f.tables } : { dens: f.dens }) } }
    case 'words':
      if (f.words.length < 2) return { error: 'Pick at least two words.' }
      if (!f.wordGames.length) return { error: 'Choose at least one game.' }
      return { game: { type: 'words', words: f.words, games: f.wordGames, ...(f.wordGames.includes('sort') ? { sortBy: f.sortBy } : {}) } }
    case 'sentences': {
      if (!f.sentences.length) return { error: 'Add at least one sentence.' }
      const bad = f.sentences.findIndex(s => !s.text.trim().includes(' ') || !s.meaning.uz.trim())
      if (bad >= 0) return { error: `Sentence ${bad + 1} needs at least two words with spaces between them, and its Uzbek meaning.` }
      return { game: { type: 'sentences', items: f.sentences.map(s => ({ text: s.text.trim(), sub: s.sub.trim() || undefined, meaning: locOut(s.meaning) as Localized })) } }
    }
  }
  return { error: '' }
})
const problem = computed(() => ('error' in out.value ? out.value.error : ''))

const saving = ref(false)
async function save() {
  const o = out.value
  if ('error' in o) return fail({ data: { statusMessage: o.error } })
  saving.value = true
  try {
    const f = form.value
    await $fetch(`/api/admin/lessons/${id.value}`, { method: 'PUT', body: { title: locOut(f.title), summary: null, unitId: f.unitId, premium: f.premium, status: f.status, game: o.game } })
    await refresh()
    fill()
    ok('Level saved')
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}

// A sample of the rounds, from the form as it stands.
const rounds = ref<Round[]>([])
const sampling = ref(false)
async function sample() {
  const o = out.value
  if ('error' in o) return
  sampling.value = true
  try {
    rounds.value = (await $fetch<{ rounds: Round[] }>(`/api/admin/lessons/${id.value}/rounds`, { method: 'POST', body: { game: o.game } })).rounds
  } catch (e) {
    fail(e)
  } finally {
    sampling.value = false
  }
}
onMounted(sample)

const deleteOpen = ref(false)
async function remove() {
  try {
    await $fetch(`/api/admin/lessons/${id.value}`, { method: 'DELETE' })
    snapshot.value = state()
    ok('Level deleted')
    await navigateTo(`/admin/lessons/${data.value?.course.id}`)
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <UDashboardPanel id="admin-level">
    <template #header>
      <AdminNavbar :title="data?.lesson.title.uz ?? 'Level'">
        <template #right>
          <UBadge
            v-if="dirty"
            label="Unsaved"
            color="warning"
            variant="subtle"
            class="max-sm:hidden"
          />
          <UButton
            label="Save"
            icon="i-lucide-check"
            :loading="saving"
            data-testid="level-save"
            @click="save"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <UButton
        :label="data?.course.title"
        icon="i-lucide-arrow-left"
        :to="`/admin/lessons/${data?.course.id}`"
        color="neutral"
        variant="link"
        class="-ms-2 self-start"
      />
      <div class="grid shrink-0 items-start gap-6 xl:grid-cols-[1fr_24rem]">
        <div class="space-y-6">
          <section class="grid gap-4 rounded-xl border border-default bg-default p-4 sm:grid-cols-3">
            <UFormField
              v-for="l in LANGS"
              :key="l.key"
              :label="`Title (${l.label})`"
              :required="l.key === 'uz'"
            >
              <UInput
                v-model="form.title[l.key]"
                :placeholder="l.key === 'uz' ? '' : form.title.uz"
                class="w-full"
                :data-testid="`level-title-${l.key}`"
              />
            </UFormField>
            <UFormField label="Unit">
              <USelect
                v-model="form.unitId"
                :items="(data?.units ?? []).map(u => ({ label: u.title, value: u.id }))"
                class="w-full"
                data-testid="level-unit"
              />
            </UFormField>
            <UFormField label="Status">
              <USelect
                v-model="form.status"
                :items="[{ label: 'Draft', value: 'draft' }, { label: 'Published', value: 'published' }]"
                class="w-full"
                data-testid="level-status"
              />
            </UFormField>
            <UFormField label="Access">
              <USwitch
                v-model="form.premium"
                label="Premium only"
                class="min-h-9 items-center"
              />
            </UFormField>
          </section>

          <section class="space-y-5 rounded-xl border border-default bg-default p-4">
            <h2 class="font-semibold text-highlighted">
              What it practises
            </h2>
            <URadioGroup
              v-model="form.type"
              :items="kinds"
              variant="card"
              orientation="horizontal"
              :ui="{ fieldset: 'grid sm:grid-cols-3 gap-2' }"
              data-testid="level-type"
            />

            <template v-if="form.type === 'maths'">
              <UFormField label="Skill">
                <USelect
                  v-model="form.skill"
                  :items="skills"
                  class="w-full sm:w-64"
                  data-testid="level-skill"
                />
              </UFormField>
              <UFormField
                v-if="usesMax"
                label="Largest number"
              >
                <UInputNumber
                  v-model="form.max"
                  :min="10"
                  :max="1000"
                  :step="10"
                  class="w-full sm:w-64"
                  data-testid="level-max"
                />
              </UFormField>
              <UFormField
                v-else
                :label="usesTables ? 'Times tables' : 'Denominators'"
                :description="usesTables ? '' : 'Halves, quarters and eighths fit together best.'"
              >
                <div class="flex flex-wrap gap-1.5">
                  <UButton
                    v-for="n in NUMBERS"
                    :key="n"
                    :label="String(n)"
                    size="sm"
                    class="w-10 justify-center"
                    :color="(usesTables ? form.tables : form.dens).includes(n) ? 'primary' : 'neutral'"
                    :variant="(usesTables ? form.tables : form.dens).includes(n) ? 'solid' : 'outline'"
                    :aria-pressed="(usesTables ? form.tables : form.dens).includes(n)"
                    @click="toggle(usesTables ? form.tables : form.dens, n)"
                  />
                </div>
              </UFormField>
              <UFormField label="Games">
                <UCheckboxGroup
                  v-model="form.mathsGames"
                  :items="games"
                  orientation="horizontal"
                  data-testid="level-games"
                />
              </UFormField>
            </template>

            <template v-else-if="form.type === 'words'">
              <UFormField
                :label="`Words (${form.words.length})`"
                description="Five or six new words are enough for one level."
              >
                <UInput
                  v-model="search"
                  icon="i-lucide-search"
                  placeholder="Find a word"
                  class="mb-3 w-full sm:w-64"
                />
                <div class="max-h-96 space-y-3 overflow-y-auto">
                  <div
                    v-for="g in groups"
                    :key="g.name"
                  >
                    <p class="mb-1.5 text-sm text-muted">
                      {{ g.name }}
                    </p>
                    <div class="flex flex-wrap gap-1.5">
                      <UButton
                        v-for="w in g.words"
                        :key="w.key"
                        :label="`${w.emoji} ${w.forms[taught!]}`"
                        size="sm"
                        :color="picked(w.key) ? 'primary' : 'neutral'"
                        :variant="picked(w.key) ? 'solid' : 'outline'"
                        :aria-pressed="picked(w.key)"
                        :title="w.forms.uz"
                        :data-testid="`word-${w.key}`"
                        @click="pick(w.key)"
                      />
                    </div>
                  </div>
                  <p
                    v-if="!groups.length"
                    class="text-sm text-muted"
                  >
                    No such word. Add it on the <ULink to="/admin/words">Words</ULink> page.
                  </p>
                </div>
              </UFormField>
              <UFormField label="Games">
                <UCheckboxGroup
                  v-model="form.wordGames"
                  :items="games"
                  orientation="horizontal"
                  data-testid="level-games"
                />
              </UFormField>
              <UFormField
                v-if="taught === 'de' && form.wordGames.includes('sort')"
                label="Sort by"
              >
                <USelect
                  v-model="form.sortBy"
                  :items="[{ label: 'Group (animals, food…)', value: 'category' }, { label: 'Article (der, die, das)', value: 'article' }]"
                  class="w-full sm:w-64"
                />
              </UFormField>
            </template>

            <div
              v-else-if="form.type === 'sentences'"
              class="space-y-3"
            >
              <div
                v-for="(s, i) in form.sentences"
                :key="s.key"
                class="grid gap-3 rounded-lg border border-default p-3 sm:grid-cols-2"
                :data-testid="`sentence-${i}`"
              >
                <UFormField
                  :label="`Sentence ${i + 1}`"
                  :description="taught === 'zh' ? 'Put a space between the words: 我 喜欢 苹果' : ''"
                  required
                >
                  <UInput
                    v-model="s.text"
                    class="w-full"
                  />
                </UFormField>
                <UFormField
                  v-if="taught === 'zh'"
                  label="Pinyin"
                >
                  <UInput
                    v-model="s.sub"
                    class="w-full"
                  />
                </UFormField>
                <UFormField
                  v-for="l in LANGS"
                  :key="l.key"
                  :label="`Meaning (${l.label})`"
                  :required="l.key === 'uz'"
                >
                  <UInput
                    v-model="s.meaning[l.key]"
                    class="w-full"
                  />
                </UFormField>
                <UButton
                  label="Remove"
                  icon="i-lucide-trash-2"
                  size="sm"
                  color="error"
                  variant="ghost"
                  class="self-end justify-self-start"
                  @click="form.sentences.splice(i, 1)"
                />
              </div>
              <UButton
                label="Add sentence"
                icon="i-lucide-plus"
                color="neutral"
                variant="outline"
                data-testid="add-sentence"
                @click="addSentence"
              />
            </div>

            <p
              v-else
              class="text-sm text-muted"
            >
              Nothing to set up. Put it last in the unit: it takes rounds from the published levels around it.
            </p>
          </section>
          <UButton
            label="Delete level"
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            size="sm"
            @click="deleteOpen = true"
          />
        </div>

        <section class="rounded-xl border border-default bg-default p-4">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-semibold text-highlighted">
              Sample rounds
            </h2>
            <UButton
              label="New sample"
              icon="i-lucide-refresh-cw"
              size="sm"
              color="neutral"
              variant="outline"
              :loading="sampling"
              :disabled="!!problem"
              data-testid="level-sample"
              @click="sample"
            />
          </div>
          <p
            v-if="problem"
            class="mt-3 text-sm text-warning"
            data-testid="level-problem"
          >
            {{ problem }}
          </p>
          <ol
            v-if="rounds.length"
            class="mt-2 divide-y divide-default"
          >
            <li
              v-for="(r, i) in rounds.map(roundLines)"
              :key="i"
              class="flex gap-3 py-3"
              data-testid="sample-round"
            >
              <UIcon
                :name="r.icon"
                class="mt-0.5 size-5 shrink-0 text-primary"
              />
              <div class="min-w-0 space-y-1 text-sm">
                <p class="font-medium text-highlighted">
                  {{ r.ask }}
                </p>
                <p class="text-muted">
                  {{ r.shown.join(', ') }}
                </p>
                <p
                  v-if="r.right"
                  class="text-success"
                >
                  Right: {{ r.right }}
                </p>
              </div>
            </li>
          </ol>
          <p
            v-else-if="!problem && !sampling"
            class="mt-3 text-sm text-muted"
          >
            {{ form.type === 'mix' ? 'This unit has no other game levels yet.' : 'No rounds yet.' }}
          </p>
        </section>
      </div>

      <UModal
        v-model:open="deleteOpen"
        title="Delete this level?"
        description="Learners' stars for it go too."
      >
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="deleteOpen = false"
            />
            <UButton
              label="Delete"
              color="error"
              data-testid="level-delete"
              @click="remove"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
