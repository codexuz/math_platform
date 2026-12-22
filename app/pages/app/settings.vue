<script setup lang="ts">
/** The exam's details, for learners on an exam course: the school, the date, the target and where they study now. The account is on the parents' page. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('set.examTitle'), robots: 'noindex' })
const { data: me } = await useMe()
const showError = useApiError()
const toast = useToast()

const exam = ref<PrepExam>(prepExam(me.value?.exam))
const examDate = ref(me.value?.goal.examDate ?? '')
const target = ref(me.value?.goal.target ?? 80)
const place = ref({ region: me.value?.place.region ?? null, district: me.value?.place.district ?? null, school: me.value?.place.school ?? '' })
// The school the student prepares for changes the topics, the tests and the plan.
const examItems = computed(() => EXAMS.map(e => ({ label: t(`exams.${e.key}.name`), value: e.key as PrepExam, avatar: { src: e.image, alt: '' } })))

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    await $fetch('/api/me', {
      method: 'PATCH',
      body: { exam: exam.value, examDate: examDate.value || null, target: target.value, place: { ...place.value, school: place.value.school.trim() || null } }
    })
    await refreshNuxtData()
    toast.add({ title: t('set.saved'), color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    showError(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="settings">
    <template #header>
      <StudentNavbar :title="t('set.examTitle')" />
    </template>
    <template #body>
      <form
        class="mx-auto w-full max-w-xl space-y-6"
        @submit.prevent="save"
      >
        <div>
          <UButton
            :label="t('g.tabs.profile')"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            to="/app/profile"
            class="-ms-2 mb-3"
          />
          <h1 class="text-2xl font-extrabold text-highlighted">
            {{ t('set.examTitle') }}
          </h1>
        </div>
        <UFormField :label="t('nav2.exam')">
          <USelectMenu
            v-model="exam"
            :items="examItems"
            value-key="value"
            :search-input="false"
            size="lg"
            class="w-full"
            data-testid="set-exam"
          />
        </UFormField>
        <UFormField :label="t('onb.date')">
          <UInput
            v-model="examDate"
            type="date"
            size="lg"
            class="w-full"
            data-testid="exam-date"
          />
        </UFormField>
        <UFormField
          :label="t('onb.target')"
          :description="t('onb.targetDescPct')"
        >
          <div class="flex items-center gap-3 pt-1">
            <USlider
              v-model="target"
              :min="40"
              :max="100"
              :step="5"
              class="flex-1"
            />
            <UBadge
              :label="`${target}%`"
              variant="soft"
              size="lg"
              class="tabular"
            />
          </div>
        </UFormField>
        <PlaceFields v-model="place" />
        <UButton
          type="submit"
          :label="t('set.save')"
          size="xl"
          block
          :loading="saving"
          data-testid="save-profile"
        />
      </form>
    </template>
  </UDashboardPanel>
</template>
