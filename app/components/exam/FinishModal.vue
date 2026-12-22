<script setup lang="ts">
/** "Finish the test?" with how many questions are still blank. */
defineProps<{ answered: number, total: number, loading?: boolean, /** An exercise of a lesson, not a test. */ exercise?: boolean }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ confirm: [] }>()
const { t } = useI18n()
</script>

<template>
  <UModal
    v-model:open="open"
    :ui="{ content: 'sm:max-w-md' }"
  >
    <template #content>
      <div class="relative p-6 text-center sm:p-8">
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="soft"
          size="sm"
          class="absolute end-4 top-4 rounded-full"
          :aria-label="t('common.close')"
          @click="open = false"
        />
        <img
          src="/img/prep/mascot-flag.webp"
          alt=""
          class="mx-auto size-32"
        >
        <h2 class="mt-3 text-2xl font-extrabold text-highlighted">
          {{ t(exercise ? 'task.finishTitle' : 'ex.finishTitle') }}
        </h2>
        <p class="mt-2 text-muted">
          {{ total - answered ? t('ex.finishBlank', { n: total - answered }) : t('ex.finishAll') }}
        </p>
        <div class="mx-auto mt-5 max-w-xs">
          <UProgress
            :model-value="answered"
            :max="total || 1"
            color="success"
          />
          <p class="mt-1.5 text-sm text-muted tabular">
            {{ t('ex.answeredOf', { n: answered, total }) }}
          </p>
        </div>
        <div class="mt-6 grid gap-3 sm:grid-cols-2">
          <UButton
            :label="t('ex.keepGoing')"
            color="neutral"
            variant="outline"
            size="xl"
            block
            @click="open = false"
          />
          <UButton
            :label="t(exercise ? 'task.finish' : 'ex.finish')"
            color="success"
            size="xl"
            block
            :loading="loading"
            data-testid="finish-confirm"
            @click="emit('confirm')"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
