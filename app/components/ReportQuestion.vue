<script setup lang="ts">
/**
 * "Report this question": a reason and an optional note, sent to the admins. `label` shows the
 * words next to the icon (the question card); without it the button is an icon (feedback banner).
 */
import { REPORT_REASONS, type ReportReason } from '#shared/utils/given'

const props = defineProps<{ questionId: number, label?: boolean, buttonClass?: string }>()
const { t } = useI18n()
const toast = useToast()
const showError = useApiError()
const open = ref(false)
const reason = ref<ReportReason>('wrong_answer')
const note = ref('')
const sending = ref(false)
/** Reported questions, so the button stays "sent" when the card and the banner both show it. */
const sent = useState<number[]>('reported-questions', () => [])
const reported = computed(() => sent.value.includes(props.questionId))
const reasons = computed(() => REPORT_REASONS.map(r => ({ label: t(`fb.reason.${r}`), value: r })))
async function send() {
  sending.value = true
  try {
    await $fetch(`/api/questions/${props.questionId}/report`, { method: 'POST', body: { reason: reason.value, note: note.value.trim() || undefined } })
    sent.value = [...sent.value, props.questionId]
    open.value = false
    toast.add({ title: t('fb.thanks'), icon: 'i-lucide-flag', color: 'success' })
  } catch (e) {
    showError(e)
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <UPopover
    v-model:open="open"
    :content="{ side: label ? 'bottom' : 'top', align: 'end' }"
  >
    <UButton
      v-if="label"
      :icon="reported ? 'i-lucide-check' : 'i-lucide-info'"
      :label="reported ? t('fb.sent') : t('player.report')"
      color="neutral"
      variant="outline"
      class="shrink-0 rounded-xl"
      :class="buttonClass"
      :disabled="reported"
      data-testid="question-report"
    />
    <UButton
      v-else
      :icon="reported ? 'i-lucide-flag-triangle-right' : 'i-lucide-flag'"
      color="neutral"
      variant="ghost"
      size="sm"
      :class="buttonClass"
      :disabled="reported"
      :aria-label="reported ? t('fb.sent') : t('fb.report')"
      data-testid="feedback-flag"
    />
    <template #content>
      <form
        class="w-72 space-y-3 p-4"
        data-testid="report-form"
        @submit.prevent="send"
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
</template>
