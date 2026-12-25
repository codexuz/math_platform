<script setup lang="ts">
/** One exercise on the lesson page: its rules in a line, what it is about, and its questions or what it practises. */
import type { DropdownMenuItem } from '@nuxt/ui'

const props = defineProps<{ exercise: BuilderExercise, first: boolean, last: boolean, locked: boolean, questions: Record<number, BuilderQuestion>, reports: Record<number, number>, /** The words of its word games. */ words?: ListWord[], lang?: TaughtLang }>()
const emit = defineEmits<{ try: [], move: [d: -1 | 1], settings: [], game: [], copy: [], remove: [], question: [id?: number], order: [ids: number[]], drop: [id: number], ai: [] }>()
const x = computed(() => props.exercise)
const name = computed(() => x.value.title?.uz || (x.value.game ? activityName(x.value.game) : x.value.name))
const menu = computed((): DropdownMenuItem[][] => [
  [
    { label: 'Name and settings', icon: 'i-lucide-settings-2', onSelect: () => emit('settings') },
    { label: 'Copy', icon: 'i-lucide-copy', onSelect: () => emit('copy') }
  ],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: () => emit('remove') }]
])
const points = computed(() => x.value.questionIds.reduce((n, q) => n + (props.questions[q]?.points ?? 0), 0))
const open = ref(false)
</script>

<template>
  <section
    class="rounded-2xl border border-default bg-default"
    :data-testid="`exercise-${exercise.id}`"
  >
    <header class="flex items-center gap-0.5 border-b border-default py-2 ps-4 pe-2">
      <UIcon
        :name="x.game ? ACTIVITY_ICONS[x.game.type] : FORM_ICONS[x.form]"
        class="me-2.5 size-5 shrink-0 text-primary"
      />
      <div class="min-w-0 flex-1">
        <h3 class="truncate text-sm font-semibold text-highlighted">
          {{ name }}
        </h3>
        <p class="truncate text-xs text-muted">
          {{ [...(x.title?.uz || x.form !== 'quiz' ? [FORM_NAMES[x.form]] : []), ...(x.form === 'game' ? [] : [plural(x.questionIds.length, 'question'), ...(points !== x.questionIds.length ? [plural(points, 'point')] : [])]), ...settingsLine(x.form, x.settings)].join(', ') }}
        </p>
      </div>
      <UButton
        icon="i-lucide-smartphone"
        label="Try"
        color="neutral"
        variant="ghost"
        size="sm"
        :ui="{ label: 'max-sm:hidden' }"
        :aria-label="`Try ${name} on the phone`"
        :disabled="!!x.gap"
        data-testid="exercise-try"
        @click="emit('try')"
      />
      <UButton
        icon="i-lucide-chevron-up"
        color="neutral"
        variant="ghost"
        size="sm"
        aria-label="Move up"
        :disabled="first || locked"
        @click="emit('move', -1)"
      />
      <UButton
        icon="i-lucide-chevron-down"
        color="neutral"
        variant="ghost"
        size="sm"
        aria-label="Move down"
        :disabled="last || locked"
        data-testid="exercise-down"
        @click="emit('move', 1)"
      />
      <UButton
        icon="i-lucide-settings-2"
        color="neutral"
        variant="ghost"
        size="sm"
        class="max-sm:hidden"
        :aria-label="`Settings of ${name}`"
        :disabled="locked"
        data-testid="exercise-settings"
        @click="emit('settings')"
      />
      <UDropdownMenu
        :items="menu"
        :content="{ align: 'end' }"
        :disabled="locked"
      >
        <UButton
          icon="i-lucide-ellipsis"
          color="neutral"
          variant="ghost"
          size="sm"
          :aria-label="`Actions for ${name}`"
          data-testid="exercise-menu"
        />
      </UDropdownMenu>
    </header>

    <p
      v-if="x.gap"
      class="flex items-center gap-2 border-b border-default bg-warning/10 px-4 py-2 text-sm font-medium text-highlighted"
      data-testid="exercise-gap"
    >
      <UIcon
        name="i-lucide-circle-dashed"
        class="size-4.5 shrink-0 text-warning"
      />{{ x.gap }} Until then learners do not see this exercise.
    </p>
    <p
      v-if="x.instructions?.uz"
      class="border-b border-default px-4 py-3 text-sm whitespace-pre-line text-toned sm:px-5"
    >
      {{ x.instructions.uz }}
    </p>

    <div
      v-if="x.material?.passage?.uz || x.material?.audio"
      class="space-y-3 border-b border-default px-4 py-3 sm:px-5"
    >
      <p
        v-if="x.material.title?.uz"
        class="font-semibold text-highlighted"
      >
        {{ x.material.title.uz }}
      </p>
      <audio
        v-if="x.material.audio"
        :key="x.material.audio"
        :src="x.material.audio"
        controls
        preload="none"
        class="w-full"
      />
      <template v-if="x.material.passage?.uz">
        <div
          class="overflow-hidden text-sm"
          :class="open ? '' : 'line-clamp-3'"
        >
          <MathText :text="x.material.passage.uz" />
        </div>
        <UButton
          :label="open ? 'Less' : 'The whole text'"
          color="neutral"
          variant="link"
          size="sm"
          class="px-0"
          :aria-expanded="open"
          @click="open = !open"
        />
      </template>
      <p
        v-if="x.material.audio"
        class="text-xs text-muted"
      >
        {{ [x.material.plays ? `Plays ${x.material.plays === 1 ? 'once' : `${x.material.plays} times`} in a try` : 'Plays as often as they like', x.material.transcript ? (x.material.showTranscript ? 'its text shows with the answers' : 'learners do not see its text') : 'no text written'].join(', ') }}
      </p>
    </div>

    <div
      v-if="x.game"
      class="flex items-start gap-3 p-4 sm:px-5"
    >
      <BuilderActivityView
        :activity="x.game"
        :words="words"
        :lang="lang"
        class="min-w-0 flex-1"
      />
      <UButton
        icon="i-lucide-pencil"
        label="Edit"
        color="neutral"
        variant="outline"
        size="sm"
        :disabled="locked"
        :aria-label="`Edit ${name}`"
        data-testid="game-edit"
        @click="emit('game')"
      />
    </div>
    <BuilderQuestionList
      v-if="x.form !== 'game'"
      :ids="x.questionIds"
      :questions="questions"
      :reports="reports"
      :locked="locked"
      @open="id => emit('question', id)"
      @order="ids => emit('order', ids)"
      @drop="id => emit('drop', id)"
      @ai="emit('ai')"
    />
  </section>
</template>
