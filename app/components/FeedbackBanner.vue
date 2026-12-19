<script setup lang="ts">
/**
 * The answer feedback banner, as on Duolingo: it slides up over the bottom of the screen, tinted
 * green (right), amber (partly right) or red (wrong). It holds the verdict, the correct answer
 * and, when wrong, the student's own answer; a flag to report the question; the solution; and the
 * Continue button, a 3D button in the verdict's colour.
 */
import { REPORT_REASONS, type ReportReason } from '#shared/utils/bank'

const props = defineProps<{
  result: Marked
  question: PublicQuestion
  given: Given | null
  last: boolean
  loading?: boolean
}>()
const emit = defineEmits<{ next: [] }>()
const { t } = useI18n()

const tone = computed(() => (props.result.correct ? 'success' : props.result.share > 0 ? 'warning' : 'error'))
// A different word of praise each time, as Duolingo does.
const praise = computed(() => t(`fb.praise${(props.question.id % 4) + 1}`))
const title = computed(() => (props.result.correct ? praise.value : props.result.share > 0 ? t('prac.partly') : t('fb.wrong')))

/** The student's answer written out: for a choice, the letter and the option's text. */
const givenText = computed(() => {
  const g = props.given
  const opts = props.question.options ?? []
  const withText = (l: string) => {
    const o = opts[LETTERS.indexOf(l)]
    return o ? `${l}) ${o}` : l
  }
  if (props.question.type === 'single' && typeof g === 'string') return withText(g)
  if (props.question.type === 'multi' && Array.isArray(g)) return g.map(withText).join('; ')
  return describeGiven(g, props.question.type)
})

const showSolution = ref(false)
// The teacher solving this problem on video, when a lesson marks it.
const videoOpen = ref(false)

// Reporting the question.
const reportOpen = ref(false)
const reason = ref<ReportReason>('wrong_answer')
const note = ref('')
const sending = ref(false)
const reported = ref(false)
const toast = useToast()
const showError = useApiError()
const reasons = computed(() => REPORT_REASONS.map(r => ({ label: t(`fb.reason.${r}`), value: r })))
async function sendReport() {
  sending.value = true
  try {
    await $fetch(`/api/questions/${props.question.id}/report`, { method: 'POST', body: { reason: reason.value, note: note.value.trim() || undefined } })
    reported.value = true
    reportOpen.value = false
    toast.add({ title: t('fb.thanks'), icon: 'i-lucide-flag', color: 'success' })
  } catch (e) {
    showError(e)
  } finally {
    sending.value = false
  }
}

const STYLE = {
  success: { panel: 'bg-success-50 border-success-200 dark:bg-success-950 dark:border-success-800', ink: 'text-success-700 dark:text-success-300', chip: 'text-success-600 dark:text-success-400', icon: 'i-lucide-check' },
  warning: { panel: 'bg-warning-50 border-warning-200 dark:bg-warning-950 dark:border-warning-800', ink: 'text-warning-800 dark:text-warning-300', chip: 'text-warning-600 dark:text-warning-400', icon: 'i-lucide-check-check' },
  error: { panel: 'bg-error-50 border-error-200 dark:bg-error-950 dark:border-error-800', ink: 'text-error-700 dark:text-error-300', chip: 'text-error-600 dark:text-error-400', icon: 'i-lucide-x' }
} as const
const s = computed(() => STYLE[tone.value])
const continueBtn = ref<{ $el?: HTMLElement } | null>(null)
onMounted(() => nextTick(() => continueBtn.value?.$el?.focus?.({ preventScroll: true })))
</script>

<template>
  <section
    class="animate-[fb-up_260ms_cubic-bezier(0.22,1,0.36,1)] border-t-2 motion-reduce:animate-none"
    :class="s.panel"
    role="status"
    aria-live="polite"
    data-testid="feedback"
    :data-tone="tone"
  >
    <UContainer class="flex max-w-3xl flex-col gap-4 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:gap-6">
      <div class="flex min-w-0 flex-1 gap-4">
        <span
          class="grid size-14 shrink-0 place-items-center rounded-full bg-default shadow-[0_3px_0_rgb(0_0_0/0.08)] max-sm:hidden"
          :class="s.chip"
          aria-hidden="true"
        >
          <UIcon
            :name="s.icon"
            class="size-8 stroke-[3]"
          />
        </span>
        <div class="min-w-0 flex-1 space-y-2">
          <div class="flex items-center gap-2">
            <UIcon
              :name="s.icon"
              class="size-6 shrink-0 sm:hidden"
              :class="s.chip"
            />
            <h2
              class="text-2xl font-extrabold tracking-tight"
              :class="s.ink"
              data-testid="feedback-title"
            >
              {{ title }}
            </h2>
            <div class="ms-auto flex items-center gap-1">
              <UButton
                v-if="result.solution"
                icon="i-lucide-lightbulb"
                :label="t('prac.solution')"
                color="neutral"
                :variant="showSolution ? 'soft' : 'ghost'"
                size="sm"
                class="font-bold"
                :class="s.ink"
                :aria-expanded="showSolution"
                data-testid="feedback-solution"
                @click="showSolution = !showSolution"
              />
              <UButton
                v-if="result.video"
                icon="i-lucide-circle-play"
                :label="t('les.videoSolution')"
                color="neutral"
                variant="ghost"
                size="sm"
                class="font-bold"
                :class="s.ink"
                data-testid="feedback-video"
                @click="videoOpen = true"
              />
              <UPopover
                v-model:open="reportOpen"
                :content="{ side: 'top', align: 'end' }"
              >
                <UButton
                  :icon="reported ? 'i-lucide-flag-triangle-right' : 'i-lucide-flag'"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :class="s.ink"
                  :disabled="reported"
                  :aria-label="reported ? t('fb.sent') : t('fb.report')"
                  data-testid="feedback-flag"
                />
                <template #content>
                  <form
                    class="w-72 space-y-3 p-4"
                    data-testid="report-form"
                    @submit.prevent="sendReport"
                  >
                    <p class="font-bold text-highlighted">
                      {{ t('fb.report') }}
                    </p>
                    <URadioGroup
                      v-model="reason"
                      :items="reasons"
                      size="sm"
                    />
                    <UTextarea
                      v-model="note"
                      :placeholder="t('fb.note')"
                      :rows="2"
                      :maxlength="500"
                      autoresize
                      class="w-full"
                    />
                    <UButton
                      type="submit"
                      :label="t('fb.send')"
                      block
                      :loading="sending"
                      data-testid="report-send"
                    />
                  </form>
                </template>
              </UPopover>
            </div>
          </div>

          <div
            v-if="!result.correct"
            class="space-y-1.5 text-[0.95rem]"
          >
            <p :class="s.ink">
              <span class="font-bold">{{ t('fb.correctAnswer') }}:</span>
              {{ ' ' }}<MathText
                :text="result.answer"
                inline
                class="font-semibold"
                data-testid="feedback-answer"
              />
            </p>
            <p
              v-if="given !== null && given !== ''"
              class="text-toned"
            >
              <span class="font-bold">{{ t('fb.yourAnswer') }}:</span>
              {{ ' ' }}<MathText
                :text="givenText"
                inline
                class="decoration-error/60 decoration-2 line-through"
                data-testid="feedback-given"
              />
            </p>
          </div>

          <div
            v-if="showSolution && result.solution"
            class="max-h-48 overflow-y-auto rounded-xl bg-default/80 p-3 text-sm text-default ring-1 ring-default"
            data-testid="feedback-solution-text"
          >
            <MathText :text="result.solution" />
          </div>
        </div>
      </div>

      <UButton
        ref="continueBtn"
        :label="last ? t('prac.finish') : t('fb.continue')"
        :color="tone === 'error' ? 'error' : tone === 'warning' ? 'warning' : 'success'"
        size="xl"
        class="justify-center uppercase tracking-wide sm:min-w-48"
        :loading="loading"
        data-testid="next"
        @click="emit('next')"
      />
    </UContainer>
    <UModal
      v-if="result.video"
      v-model:open="videoOpen"
      :title="t('les.videoSolution')"
      :description="`${result.video.lesson} · ${clock(result.video.at)} · ${result.video.label}`"
      :ui="{ content: 'sm:max-w-3xl' }"
    >
      <template #body>
        <LessonVideo
          :video="result.video.video"
          :start="result.video.at"
          autoplay
          data-testid="feedback-video-player"
        />
      </template>
      <template #footer>
        <UButton
          :label="t('les.openLesson')"
          trailing-icon="i-lucide-arrow-up-right"
          :to="`/app/lesson/${result.video.lessonId}`"
          target="_blank"
          color="neutral"
          variant="outline"
        />
      </template>
    </UModal>
  </section>
</template>
