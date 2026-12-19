<script setup lang="ts">
/** The AI tutor on its own page: one ongoing chat about anything the student is learning. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('tutor.title'), robots: 'noindex' })
</script>

<template>
  <UDashboardPanel id="tutor">
    <template #header>
      <StudentNavbar :title="t('tutor.title')" />
    </template>

    <template #body>
      <div class="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">
        <div class="min-h-[28rem] flex-1">
          <TutorChat
            :place="{ ctx: 'general' }"
            variant="page"
          />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
