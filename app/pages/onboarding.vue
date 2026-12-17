<script setup lang="ts">
import type { StepperItem, RadioGroupItem } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })
const { t, locale } = useI18n()
const { loggedIn, fetch: refreshSession } = useUserSession()
const showError = useApiError()
useSeoMeta({ title: () => t('onb.title'), robots: 'noindex' })
if (loggedIn.value) await navigateTo('/app')

const step = ref(0)
const items = computed<StepperItem[]>(() => [
  { title: t('onb.sExam'), icon: 'i-lucide-target' },
  { title: t('onb.sAbout'), icon: 'i-lucide-user' },
  { title: t('onb.sGoal'), icon: 'i-lucide-calendar' },
  { title: t('onb.sAccount'), icon: 'i-lucide-key-round' }
])

const exam = ref('ms')
const examItems = computed<RadioGroupItem[]>(() => EXAMS.map(e => ({
  value: e.key,
  label: t(`exams.${e.key}.name`),
  description: e.key === 'ms' ? t('exams.grades', { from: e.grades[0], to: e.grades[1] }) : t('exams.soon'),
  disabled: e.key !== 'ms'
})))

const name = ref('')
const grade = ref<number | undefined>(11)
const gradeItems = computed(() => Array.from({ length: 12 }, (_, i) => ({ label: t('onb.gradeN', { n: i + 1 }), value: i + 1 })))

const examDate = ref('')
const noDate = ref(false)
const target = ref(55)
const scale = EXAMS.find(e => e.key === 'ms')!.scale!
const band = computed(() => [...[['A+', 70], ['A', 65], ['B+', 60], ['B', 55], ['C+', 50], ['C', 46]] as const].find(([, min]) => target.value >= min)?.[0] ?? null)

const phone = ref('')
const password = ref('')
const today = new Date().toISOString().slice(0, 10)

const problem = computed(() => {
  if (step.value === 1 && name.value.trim().length < 2) return t('onb.nameNeeded')
  if (step.value === 2 && !noDate.value && examDate.value && examDate.value < today) return t('onb.datePast')
  if (step.value === 3) {
    if (!normalizePhone(phone.value)) return t('auth.phoneInvalid')
    if (password.value.length < 6) return t('auth.passwordShort')
  }
  return null
})
const touched = ref(false)
const loading = ref(false)

async function next() {
  touched.value = true
  if (problem.value) return
  touched.value = false
  if (step.value < items.value.length - 1) { step.value++; return }
  loading.value = true
  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        name: name.value.trim(),
        phone: phone.value,
        password: password.value,
        grade: grade.value ?? null,
        exam: 'ms',
        examDate: noDate.value || !examDate.value ? null : examDate.value,
        target: target.value,
        locale: locale.value
      }
    })
    await refreshSession()
    await navigateTo('/app')
  } catch (err) {
    showError(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard
    class="w-full max-w-2xl"
    :ui="{ body: 'space-y-6 sm:p-8' }"
  >
    <UStepper
      v-model="step"
      :items="items"
      :linear="true"
      size="sm"
      class="w-full"
      :ui="{ title: 'hidden sm:block' }"
    />

    <div class="flex items-center gap-4">
      <img
        :src="step === 3 ? '/img/mascot-cheer.webp' : step === 2 ? '/img/mascot-think.webp' : '/img/mascot.webp'"
        alt=""
        class="size-16 shrink-0 sm:size-20"
      >
      <div class="min-w-0">
        <h1 class="text-xl font-bold text-highlighted sm:text-2xl">
          {{ t(`onb.h${step}`) }}
        </h1>
        <p class="text-sm text-muted">
          {{ t(`onb.d${step}`) }}
        </p>
      </div>
    </div>

    <URadioGroup
      v-if="step === 0"
      v-model="exam"
      :items="examItems"
      variant="card"
      indicator="end"
      :ui="{ fieldset: 'grid gap-3 sm:grid-cols-2' }"
      data-testid="exam"
    />

    <div
      v-else-if="step === 1"
      class="grid gap-4 sm:grid-cols-2"
    >
      <UFormField
        :label="t('onb.name')"
        required
        :error="touched && problem ? problem : undefined"
      >
        <UInput
          v-model="name"
          :placeholder="t('onb.namePh')"
          size="lg"
          class="w-full"
          autocomplete="given-name"
          data-testid="name"
          @keydown.enter="next"
        />
      </UFormField>
      <UFormField :label="t('onb.grade')">
        <USelect
          v-model="grade"
          :items="gradeItems"
          size="lg"
          class="w-full"
        />
      </UFormField>
    </div>

    <div
      v-else-if="step === 2"
      class="space-y-6"
    >
      <UFormField
        :label="t('onb.date')"
        :error="touched && problem ? problem : undefined"
      >
        <div class="flex flex-wrap items-center gap-4">
          <UInput
            v-model="examDate"
            type="date"
            :min="today"
            :disabled="noDate"
            size="lg"
          />
          <UCheckbox
            v-model="noDate"
            :label="t('onb.noDate')"
          />
        </div>
      </UFormField>
      <UFormField
        :label="t('onb.target')"
        :description="t('onb.targetDesc', { pass: 46, max: scale.max })"
      >
        <div class="flex items-center gap-4 pt-2">
          <USlider
            v-model="target"
            :min="46"
            :max="scale.max"
            :step="1"
            class="flex-1"
          />
          <UBadge
            :label="`${target}${band ? ` · ${band}` : ''}`"
            size="lg"
            variant="soft"
            class="tabular"
          />
        </div>
      </UFormField>
    </div>

    <div
      v-else
      class="grid gap-4 sm:grid-cols-2"
    >
      <UFormField
        :label="t('auth.phone')"
        required
      >
        <UInput
          v-model="phone"
          type="tel"
          placeholder="+998 90 123 45 67"
          autocomplete="tel"
          size="lg"
          class="w-full"
          data-testid="phone"
        />
      </UFormField>
      <UFormField
        :label="t('auth.password')"
        :hint="t('auth.min6')"
        required
      >
        <UInput
          v-model="password"
          type="password"
          autocomplete="new-password"
          size="lg"
          class="w-full"
          data-testid="password"
          @keydown.enter="next"
        />
      </UFormField>
      <UAlert
        v-if="touched && problem"
        :title="problem"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
        class="sm:col-span-2"
      />
    </div>

    <template #footer>
      <div class="flex items-center justify-between gap-3">
        <UButton
          v-if="step > 0"
          :label="t('onb.back')"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          @click="step--"
        />
        <UButton
          v-else
          :label="t('auth.haveAccount')"
          to="/login"
          color="neutral"
          variant="ghost"
        />
        <UButton
          :label="step === 3 ? t('onb.finish') : t('onb.next')"
          :trailing-icon="step === 3 ? 'i-lucide-check' : 'i-lucide-arrow-right'"
          size="lg"
          :loading="loading"
          data-testid="next"
          @click="next"
        />
      </div>
    </template>
  </UCard>
</template>
