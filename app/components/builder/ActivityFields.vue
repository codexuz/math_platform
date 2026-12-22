<script setup lang="ts">
/** One exercise: a maths skill, some words or some sentences, and the games that practise it. */
const a = defineModel<ActivityForm>({ required: true })
defineProps<{ subject: CourseSubject, ai: boolean }>()
const lang = ref<Lang3>('uz')
const SKILLS = MATHS_SKILLS.map(value => ({ value, label: SKILL_NAMES[value] }))
/** Another skill has other games. */
function setSkill(skill: MathsSkill) {
  if (a.value.type === 'maths') a.value = { ...a.value, skill, games: [...SKILL_GAMES[skill]] }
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

    <template v-else>
      <div class="flex justify-end">
        <BuilderLangs
          v-model="lang"
          label="Meanings"
          :items="langChips({ uz: a.items.every(s => s.meaning.uz) ? '1' : '', ru: a.items.every(s => s.meaning.ru) ? '1' : '', en: a.items.every(s => s.meaning.en) ? '1' : '' })"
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
              :placeholder="subject === 'zh' ? '我 是 学生' : subject === 'de' ? 'Ich bin ein Schüler' : 'I am a pupil'"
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
              v-if="subject === 'zh'"
              v-model="s.sub"
              placeholder="Pinyin"
              :aria-label="`Pinyin of sentence ${i + 1}`"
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
        v-if="subject === 'zh'"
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
      v-if="a.type !== 'sentences'"
      label="Games"
    >
      <BuilderToggles
        v-model="a.games"
        label="Games"
        :items="games"
      />
    </UFormField>
    <UFormField
      v-if="a.type === 'words' && subject === 'de' && a.games.includes('sort')"
      label="Sort words by"
    >
      <USelect
        :model-value="a.sortBy ?? 'category'"
        :items="[{ label: 'Group', value: 'category' }, { label: 'der, die, das', value: 'article' }]"
        class="w-44"
        @update:model-value="v => { if (a.type === 'words') a.sortBy = v as 'category' | 'article' }"
      />
    </UFormField>
  </div>
</template>
