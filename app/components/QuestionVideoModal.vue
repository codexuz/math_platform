<script setup lang="ts">
/** The teacher solving a question on video, from the moment a lesson marks it. */
defineProps<{ video: QuestionVideo, title?: string }>()
const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title || t('les.videoSolution')"
    :description="`${video.lesson} · ${clock(video.at)} · ${video.label}`"
    :ui="{ content: 'sm:max-w-3xl' }"
  >
    <template #body>
      <LessonVideo
        :video="video.video"
        :start="video.at"
        autoplay
        data-testid="feedback-video-player"
      />
    </template>
    <template #footer>
      <UButton
        :label="t('les.openLesson')"
        trailing-icon="i-lucide-arrow-up-right"
        :to="`/app/lesson/${video.lessonId}/video`"
        target="_blank"
        color="neutral"
        variant="outline"
      />
    </template>
  </UModal>
</template>
