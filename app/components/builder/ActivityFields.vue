<script setup lang="ts">
/** One exercise: a maths skill, some words or some sentences, and the kinds of rounds that practise it. */
const a = defineModel<ActivityForm>({ required: true })
const props = defineProps<{ subject: CourseSubject, ai: boolean }>()
const lang = ref<Lang3>('uz')
const SKILLS = MATHS_SKILLS.map(value => ({ value, label: SKILL_NAMES[value] }))
/** Another skill has other kinds. */
function setSkill(skill: MathsSkill) {
  if (a.value.type === 'maths') a.value = { ...a.value, skill, games: [...SKILL_GAMES[skill]] }
}
const language = computed(() => languageOf(props.subject))
const chips = (list: Loc3[]) => { const all = (l: Lang3) => (list.length && list.every(t => t[l].trim()) ? '1' : ''); return langChips({ uz: all('uz'), ru: all('ru'), en: all('en') }) }
const LANG_NAMES: Record<Lang3, string> = { uz: 'Uzbek', ru: 'Russian', en: 'English' }
/** Enter goes on to the next thing of the group, a new one after the last. */
async function nextThing(g: { items: { key: number, text: Loc3 }[] }, i: number, e: Event) {
  const list = (e.target as HTMLElement).closest('ul')
  if (i === g.items.length - 1 && g.items.length < 12) g.items.push(newThing())
  await nextTick()
  list?.querySelectorAll('input')[i + 1]?.focus()
}
const games = computed(() => (a.value.type === 'maths' ? SKILL_GAMES[a.value.skill] : WORD_GAMES).map(g => ({ value: g, label: GAME_NAMES[g], icon: GAME_ICONS[g] })))
const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }))
const MAX = [10, 20, 50, 100, 1000].map(value => ({ value, label: `Up to ${value}` }))
// A stored limit that is not one of the usual ones is offered too.
const limits = computed(() => (a.value.type === 'maths' && !MAX.some(m => m.value === (a.value as { max: number }).max) ? [...MAX, { value: a.value.max, label: `Up to ${a.value.max}` }] : MAX))
</script>

<template>
  <div class="space-y-5">
    <template v-if="a.type === 'maths'">
      <UFormField label="Skill">
        <USelect
          :model-value="a.skill"
          :items="SKILLS"
          class="w-52"
          data-testid="maths-skill"
          @update:model-value="v => setSkill(v as MathsSkill)"
        />
      </UFormField>
      <UFormField
        v-if="a.skill === 'multiply' || a.skill === 'divide'"
        label="Tables"
      >
        <BuilderToggles
          v-model="a.tables"
          label="Tables"
          :items="span(2, 12)"
        />
      </UFormField>
      <UFormField
        v-else-if="a.skill === 'fractions'"
        label="Parts of a whole"
        help="2 is halves, 4 is quarters. Five at most."
      >
        <BuilderToggles
          :model-value="a.dens"
          label="Parts of a whole"
          :items="span(2, 12)"
          @update:model-value="v => { if (a.type === 'maths' && v.length <= 5) a.dens = v }"
        />
      </UFormField>
      <UFormField
        v-else
        label="Numbers"
      >
        <USelect
          v-model="a.max"
          :items="limits"
          class="w-40"
          data-testid="maths-max"
        />
      </UFormField>
    </template>

    <template v-else-if="a.type === 'words'">
      <BuilderWordPicker
        v-model="a.words"
        :lang="subject as TaughtLang"
        :max="20"
        :ai="ai"
      />
    </template>

    <template v-else-if="a.type === 'match'">
      <div class="flex items-center justify-between gap-3">
        <p class="text-sm text-muted">
          A picture is optional. Four pairs show at a time.
        </p>
        <BuilderLangs
          v-model="lang"
          label="Pairs"
          :items="chips(a.items.flatMap(p => [p.left, p.right]))"
        />
      </div>
      <ol class="space-y-2">
        <li
          v-for="(p, i) in a.items"
          :key="p.key"
          class="flex items-center gap-2"
        >
          <BuilderEmojiInput v-model="p.emoji" />
          <div class="grid flex-1 gap-2 sm:grid-cols-2">
            <UInput
              v-model="p.left[lang]"
              :placeholder="lang === 'uz' ? ['Fotosintez', 'Ildiz', 'Barg', 'Gul'][i] ?? 'Card' : p.left.uz || LANG_NAMES[lang]"
              :aria-label="`Pair ${i + 1}, left card in ${LANG_NAMES[lang]}`"
              :maxlength="60"
              :data-testid="`left-${i}`"
            />
            <UInput
              v-model="p.right[lang]"
              :placeholder="lang === 'uz' ? ['Yorug‘likdan oziq hosil qilish', 'Suvni yerdan oladi', 'Quyosh nurini ushlaydi', 'Urug‘ beradi'][i] ?? 'Its match' : p.right.uz || LANG_NAMES[lang]"
              :aria-label="`Pair ${i + 1}, right card in ${LANG_NAMES[lang]}`"
              :maxlength="80"
              :data-testid="`right-${i}`"
            />
          </div>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            :aria-label="`Remove pair ${i + 1}`"
            @click="a.items.splice(i, 1)"
          />
        </li>
      </ol>
      <UButton
        v-if="a.items.length < 24"
        icon="i-lucide-plus"
        label="Add a pair"
        color="neutral"
        variant="soft"
        size="sm"
        data-testid="add-pair"
        @click="a.items.push(newPair())"
      />
    </template>

    <template v-else-if="a.type === 'groups'">
      <div class="flex items-center justify-between gap-3">
        <p class="text-sm text-muted">
          Each thing belongs to one group only.
        </p>
        <BuilderLangs
          v-model="lang"
          label="Groups"
          :items="chips(a.groups.flatMap(g => [g.name, ...g.items.filter(t => t.text.uz).map(t => t.text)]))"
        />
      </div>
      <div
        class="grid gap-3"
        :class="a.groups.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'"
      >
        <section
          v-for="(g, k) in a.groups"
          :key="g.key"
          class="space-y-2 rounded-xl bg-elevated/50 p-3"
        >
          <div class="flex gap-1">
            <UInput
              v-model="g.name[lang]"
              :placeholder="lang === 'uz' ? ['Tirik', 'Jonsiz', 'Uchinchi guruh'][k] : g.name.uz || LANG_NAMES[lang]"
              :aria-label="`Name of group ${k + 1} in ${LANG_NAMES[lang]}`"
              :maxlength="40"
              class="flex-1 font-semibold"
              :data-testid="`group-${k}`"
            />
            <UButton
              v-if="a.groups.length > 2"
              icon="i-lucide-trash-2"
              color="neutral"
              variant="ghost"
              :aria-label="`Remove group ${k + 1}`"
              @click="a.groups.splice(k, 1)"
            />
          </div>
          <ul class="space-y-1.5">
            <li
              v-for="(t, i) in g.items"
              :key="t.key"
            >
              <UInput
                v-model="t.text[lang]"
                :placeholder="t.text.uz || `Thing ${i + 1}`"
                :aria-label="`Group ${k + 1}, thing ${i + 1} in ${LANG_NAMES[lang]}`"
                :maxlength="60"
                class="w-full"
                :data-testid="`thing-${k}-${i}`"
                @keydown.enter.prevent="nextThing(g, i, $event)"
              />
            </li>
          </ul>
          <UButton
            v-if="g.items.length < 12"
            icon="i-lucide-plus"
            label="Add"
            color="neutral"
            variant="ghost"
            size="sm"
            :aria-label="`Add a thing to group ${k + 1}`"
            @click="g.items.push(newThing())"
          />
        </section>
      </div>
      <UButton
        v-if="a.groups.length < 3"
        icon="i-lucide-plus"
        label="A third group"
        color="neutral"
        variant="soft"
        size="sm"
        @click="a.groups.push(newGroup())"
      />
    </template>

    <template v-else>
      <div class="flex justify-end">
        <BuilderLangs
          v-model="lang"
          label="Meanings"
          :items="chips(a.items.map(s => s.meaning))"
        />
      </div>
      <ol class="space-y-3">
        <li
          v-for="(s, i) in a.items"
          :key="s.key"
          class="flex items-start gap-2"
        >
          <div class="grid flex-1 gap-2 sm:grid-cols-2">
            <UInput
              v-model="s.text"
              :placeholder="{ en: 'I am a pupil', de: 'Ich bin ein Schüler', zh: '我 是 学生', ru: 'Я ученик' }[subject] ?? `Sentence in ${language.name}`"
              :dir="language.rtl ? 'rtl' : undefined"
              :aria-label="`Sentence ${i + 1}`"
              :maxlength="120"
              :data-testid="`sentence-${i}`"
            />
            <UInput
              v-model="s.meaning[lang]"
              :placeholder="lang === 'uz' ? 'Meaning in Uzbek' : s.meaning.uz || 'Meaning'"
              :aria-label="`Meaning of sentence ${i + 1}`"
              :maxlength="160"
              :data-testid="`meaning-${i}`"
            />
            <UInput
              v-if="language.reading"
              v-model="s.sub"
              :placeholder="`${language.reading} (optional)`"
              :aria-label="`${language.reading} of sentence ${i + 1}`"
              :maxlength="160"
              class="sm:col-span-2"
            />
          </div>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            :aria-label="`Remove sentence ${i + 1}`"
            @click="a.items.splice(i, 1)"
          />
        </li>
      </ol>
      <p
        v-if="language.joined"
        class="text-sm text-muted"
      >
        Put a space between the words: learners build the sentence from them.
      </p>
      <UButton
        v-if="a.items.length < 30"
        icon="i-lucide-plus"
        label="Add a sentence"
        color="neutral"
        variant="soft"
        size="sm"
        data-testid="add-sentence"
        @click="a.items.push(newSentence())"
      />
    </template>

    <UFormField
      v-if="a.type === 'maths' || a.type === 'words'"
      label="Kinds"
    >
      <BuilderToggles
        v-model="a.games"
        label="Kinds"
        :items="games"
      />
    </UFormField>
    <UFormField
      v-if="a.type === 'words' && language.articles && a.games.includes('sort')"
      label="Sort words by"
    >
      <USelect
        :model-value="a.sortBy ?? 'category'"
        :items="[{ label: 'Group', value: 'category' }, { label: `Article (${language.articles.slice(0, 3).join(', ')})`, value: 'article' }]"
        class="w-44"
        @update:model-value="v => { if (a.type === 'words') a.sortBy = v as 'category' | 'article' }"
      />
    </UFormField>
  </div>
</template>
