<script setup lang="ts">
/** One exercise: a maths skill, some words or some sentences, and the games that practise it. */
const a = defineModel<ActivityForm>({ required: true })
defineProps<{ first: boolean, last: boolean }>()
defineEmits<{ move: [d: number], remove: [] }>()
const b = useBuilder()
const subject = computed(() => b.data.value.course.subject)
const gap = computed(() => activityGap(a.value))
const heading = computed(() => (a.value.type === 'maths' ? SKILL_NAMES[a.value.skill] : a.value.type === 'words' ? 'Words' : 'Sentences'))
const games = computed(() => (a.value.type === 'maths' ? SKILL_GAMES[a.value.skill] : WORD_GAMES).map(g => ({ value: g, label: GAME_NAMES[g], icon: GAME_ICONS[g] })))
const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }))
const MAX = [10, 20, 50, 100, 1000].map(value => ({ value, label: `Up to ${value}` }))
// A stored limit that is not one of the usual ones is offered too.
const limits = computed(() => (a.value.type === 'maths' && !MAX.some(m => m.value === (a.value as { max: number }).max) ? [...MAX, { value: a.value.max, label: `Up to ${a.value.max}` }] : MAX))
</script>

<template>
  <div class="rounded-xl border border-default">
    <div class="flex items-center gap-1 border-b border-default py-1.5 ps-4 pe-1.5">
      <h3 class="flex-1 text-sm font-semibold text-highlighted">
        {{ heading }}
      </h3>
      <UButton
        icon="i-lucide-arrow-up"
        color="neutral"
        variant="ghost"
        size="sm"
        aria-label="Move up"
        :disabled="first"
        @click="$emit('move', -1)"
      />
      <UButton
        icon="i-lucide-arrow-down"
        color="neutral"
        variant="ghost"
        size="sm"
        aria-label="Move down"
        :disabled="last"
        @click="$emit('move', 1)"
      />
      <UButton
        icon="i-lucide-trash-2"
        color="error"
        variant="ghost"
        size="sm"
        aria-label="Delete"
        @click="$emit('remove')"
      />
    </div>
    <div class="space-y-4 p-4">
      <template v-if="a.type === 'maths'">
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
        <BuilderWordPicker v-model="a.words" />
      </template>

      <template v-else>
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
                v-model="s.meaning[b.lang.value]"
                :placeholder="b.lang.value === 'uz' ? 'Meaning in Uzbek' : s.meaning.uz || 'Meaning'"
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
      <p
        v-if="gap"
        class="text-sm font-medium text-orange-700 dark:text-orange-300"
      >
        Not saved yet. {{ gap }}
      </p>
    </div>
  </div>
</template>
