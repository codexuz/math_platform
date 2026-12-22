<script setup lang="ts">
/**
 * How a try at an exercise went: passed or not, the percent and what it brought, and what to do
 * next: the following exercise, another try, or back to the lesson.
 */
const emit = defineEmits<{ again: [] }>()
const props = defineProps<{ exerciseId: number, lessonId: number, percent: number, pass: number, passed: boolean, waiting: boolean, stars?: number, xp: number, coins?: number, correct: number, total: number, /** The finished try, to look through its answers. */ review?: number | null, /** A game has no right-or-wrong list to open. */ game?: boolean }>()
const { t, locale } = useI18n()
const { data } = useFetch<ExerciseView>(`/api/exercises/${props.exerciseId}`, { query: { lang: locale }, server: false, lazy: true })
const { start, busy } = useStart()
const next = computed(() => data.value?.next ?? null)
const more = computed(() => !!data.value && (data.value.tries === null || data.value.used < data.value.tries))
const again = () => (props.game ? emit('again') : start({ mode: 'exercise', exerciseId: props.exerciseId }))
</script>

<template>
  <div
    class="mx-auto flex w-full max-w-md flex-col items-center gap-5 py-8 text-center"
    data-testid="summary"
  >
    <img
      :src="waiting ? '/img/mascot-think.webp' : passed ? '/img/mascot-cheer.webp' : '/img/prep/mascot-flag.webp'"
      alt=""
      class="h-40 object-contain"
    >
    <div class="space-y-1">
      <h1
        class="text-3xl font-extrabold text-highlighted"
        data-testid="verdict"
      >
        {{ waiting ? t('task.waitingTitle') : passed ? t('task.passed') : t('task.failed') }}
      </h1>
      <p
        v-if="waiting"
        class="text-muted"
      >
        {{ t('task.waitingSub') }}
      </p>
      <p
        v-else-if="!passed"
        class="text-muted"
      >
        {{ t('task.need', { n: pass }) }}
      </p>
    </div>
    <ProgressRing
      v-if="!waiting"
      :percent="percent"
      :size="112"
    />
    <div class="flex flex-wrap justify-center gap-x-7 gap-y-2 text-xl font-extrabold text-highlighted">
      <span class="flex items-center gap-1.5"><UIcon
        name="i-lucide-circle-check"
        class="size-6 text-success"
      />{{ correct }} / {{ total }}</span>
      <span class="flex items-center gap-1.5"><UIcon
        name="i-lucide-zap"
        class="size-6 text-xp"
      />+{{ xp }} XP</span>
      <span
        v-if="coins"
        class="flex items-center gap-1.5"
      ><img
        src="/img/game/coin.webp"
        alt=""
        class="size-7"
      >+{{ coins }}</span>
    </div>
    <slot />
    <div class="w-full space-y-3 pt-2">
      <UButton
        v-if="!passed && !waiting && more"
        :label="t('task.retry')"
        size="xl"
        block
        :loading="!!busy"
        data-testid="again"
        @click="again"
      />
      <UButton
        v-else-if="next"
        :label="t('task.next')"
        :to="`/app/exercise/${next}`"
        size="xl"
        block
        data-testid="next-exercise"
      />
      <UButton
        :label="t('les.backToLesson')"
        :to="`/app/lesson/${lessonId}`"
        size="xl"
        block
        :color="(!passed && !waiting && more) || next ? 'neutral' : 'primary'"
        :variant="(!passed && !waiting && more) || next ? 'outline' : 'solid'"
        data-testid="back-to-lesson"
      />
      <UButton
        v-if="review"
        :label="t('res.review')"
        :to="`/app/results/${review}`"
        color="neutral"
        variant="ghost"
        size="lg"
        block
        data-testid="see-answers"
      />
    </div>
  </div>
</template>
