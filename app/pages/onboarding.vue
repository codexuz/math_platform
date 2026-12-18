<script setup lang="ts">
import type { RadioGroupItem } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })
const { t, locale } = useI18n()
const { loggedIn, fetch: refreshSession } = useUserSession()
const showError = useApiError()
useSeoMeta({ title: () => t('onb.title'), robots: 'noindex' })
if (loggedIn.value) await navigateTo('/app')

const step = ref(0)
const { data: providers } = useFetch<{ telegram: boolean, telegramWidget: { clientId: string, phone: boolean } | null }>('/api/auth/providers', { key: 'auth-providers', default: () => ({ telegram: false, telegramWidget: null }) })
const items = computed(() => [
  { title: t('onb.sExam'), icon: 'i-lucide-target' },
  { title: t('onb.sAbout'), icon: 'i-lucide-user' },
  { title: t('onb.sGoal'), icon: 'i-lucide-calendar' },
  { title: t('onb.sAccount'), icon: 'i-lucide-key-round' }
])

const exam = ref<PrepExam>('pm')
const examItems = computed<RadioGroupItem[]>(() => EXAMS.map(e => ({
  value: e.key,
  label: t(`exams.${e.key}.name`),
  desc: t(`exams.${e.key}.desc`),
  image: e.image
})))

const name = ref('')
const grade = ref<number | undefined>(4)
const gradeItems = computed(() => Array.from({ length: 6 }, (_, i) => ({ label: t('onb.gradeN', { n: i + 3 }), value: i + 3 })))

/** Where the student studies, as Ziyoly asks: region, then its district or city, then the school. */
const region = ref<string | undefined>()
const district = ref<string | undefined>()
const school = ref('')
const regionItems = computed(() => REGIONS.map(r => ({ label: r.name[locale.value as 'uz' | 'ru' | 'en'] ?? r.name.uz, value: r.code })))
const districtItems = computed(() => regionByCode(region.value)?.districts ?? [])
watch(region, () => { if (!isDistrictOf(region.value, district.value)) district.value = undefined })

const examDate = ref('')
const noDate = ref(false)
/** The share of marks to aim for; the schools admit from the top of the list. */
const target = ref(80)

const phone = ref('')
const password = ref('')
const today = new Date().toISOString().slice(0, 10)

/** What still needs fixing on this step, by field; the first one blocks Continue. */
const problems = computed<Record<string, string>>(() => {
  const p: Record<string, string> = {}
  if (step.value === 1) {
    if (name.value.trim().length < 2) p.name = t('onb.nameNeeded')
    if (!region.value) p.region = t('onb.regionNeeded')
    else if (!district.value) p.district = t('onb.districtNeeded')
    if (school.value.trim().length < 1) p.school = t('onb.schoolNeeded')
  }
  if (step.value === 2 && !noDate.value && examDate.value && examDate.value < today) p.date = t('onb.datePast')
  if (step.value === 3) {
    if (!normalizePhone(phone.value)) p.account = t('auth.phoneInvalid')
    else if (password.value.length < 6) p.account = t('auth.passwordShort')
  }
  return p
})
const problem = computed(() => Object.values(problems.value)[0] ?? null)
const err = (field: string) => (touched.value ? problems.value[field] : undefined)
/** The answers a new account starts with. */
function answers() {
  return {
    name: name.value.trim() || undefined,
    grade: grade.value ?? null,
    exam: exam.value,
    examDate: noDate.value || !examDate.value ? null : examDate.value,
    target: target.value,
    region: region.value ?? null,
    district: district.value ?? null,
    school: school.value.trim() || null
  }
}
/** Before going to Telegram, keep the answers so the new account gets them (read once by the server). */
function keepAnswers() {
  // Written straight away: the page is about to be left for Telegram.
  document.cookie = `onb=${encodeURIComponent(JSON.stringify(answers()))}; Max-Age=${15 * 60}; Path=/; SameSite=Lax`
}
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
      body: { ...answers(), name: name.value.trim(), phone: phone.value, password: password.value, locale: locale.value }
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
  <div class="w-full max-w-xl">
    <div class="mb-8">
      <div class="flex items-center justify-between gap-3 text-sm">
        <span class="font-semibold text-primary">{{ t('onb.step', { n: step + 1, total: items.length }) }}</span>
        <span class="text-muted">{{ items[step]?.title }}</span>
      </div>
      <div
        class="mt-3 grid grid-cols-4 gap-1.5"
        role="progressbar"
        :aria-valuenow="step + 1"
        aria-valuemin="1"
        :aria-valuemax="items.length"
        :aria-valuetext="t('onb.step', { n: step + 1, total: items.length })"
        data-testid="onb-progress"
      >
        <span
          v-for="(it, i) in items"
          :key="it.title"
          class="h-1.5 rounded-full transition-colors duration-300"
          :class="i <= step ? 'bg-primary' : 'bg-accented'"
        />
      </div>
    </div>

    <div class="mb-8 flex items-center gap-4">
      <span class="grid size-20 shrink-0 place-items-center rounded-3xl bg-primary-50 ring-1 ring-primary-100 dark:bg-primary-950/40 dark:ring-primary-900/60">
        <img
          :src="step === 3 ? '/img/mascot-cheer.webp' : step === 2 ? '/img/mascot-think.webp' : '/img/mascot.webp'"
          alt=""
          class="size-16"
        >
      </span>
      <div class="min-w-0">
        <h1 class="text-2xl font-semibold text-highlighted sm:text-3xl">
          {{ t(`onb.h${step}`) }}
        </h1>
        <p class="mt-1 text-muted">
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
      :ui="{
        fieldset: 'grid gap-3',
        item: 'items-center rounded-2xl p-4 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-50/60 dark:has-data-[state=checked]:bg-primary-950/30',
        label: 'flex items-center gap-4'
      }"
      data-testid="exam"
    >
      <template #label="{ item }">
        <span class="grid h-16 w-18 shrink-0 place-items-center rounded-xl bg-primary-50 dark:bg-primary-950/40">
          <img
            :src="String((item as Record<string, unknown>).image)"
            alt=""
            class="h-12 w-15 object-contain"
            width="60"
            height="48"
          >
        </span>
        <span class="min-w-0">
          <span class="block font-semibold text-highlighted">{{ (item as Record<string, unknown>).label }}</span>
          <span class="mt-0.5 block text-sm font-normal text-toned">{{ (item as Record<string, unknown>).desc }}</span>
        </span>
      </template>
    </URadioGroup>

    <div
      v-else-if="step === 1"
      class="grid gap-5 sm:grid-cols-2"
    >
      <UFormField
        :label="t('onb.name')"
        required
        :error="err('name')"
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
      <UFormField
        :label="t('onb.region')"
        required
        :error="err('region')"
      >
        <USelectMenu
          v-model="region"
          :items="regionItems"
          value-key="value"
          :placeholder="t('onb.regionPh')"
          :search-input="{ placeholder: t('onb.search') }"
          size="lg"
          class="w-full"
          data-testid="region"
        />
      </UFormField>
      <UFormField
        :label="t('onb.district')"
        required
        :error="err('district')"
      >
        <USelectMenu
          v-model="district"
          :items="districtItems"
          :placeholder="region ? t('onb.districtPh') : t('onb.districtFirst')"
          :search-input="{ placeholder: t('onb.search') }"
          :disabled="!region"
          size="lg"
          class="w-full"
          data-testid="district"
        />
      </UFormField>
      <UFormField
        :label="t('onb.school')"
        :help="t('onb.schoolHelp')"
        required
        :error="err('school')"
        class="sm:col-span-2"
      >
        <UInput
          v-model="school"
          :placeholder="t('onb.schoolPh')"
          size="lg"
          maxlength="120"
          class="w-full"
          data-testid="school"
          @keydown.enter="next"
        />
      </UFormField>
    </div>

    <div
      v-else-if="step === 2"
      class="space-y-6"
    >
      <UFormField
        :label="t('onb.date')"
        :error="err('date')"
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
        :description="t('onb.targetDescPct')"
      >
        <div class="flex items-center gap-4 pt-2">
          <USlider
            v-model="target"
            :min="40"
            :max="100"
            :step="5"
            class="flex-1"
          />
          <UBadge
            :label="`${target}%`"
            size="lg"
            variant="soft"
            class="tabular"
          />
        </div>
      </UFormField>
    </div>

    <div
      v-else
      class="grid gap-5"
    >
      <div
        v-if="providers?.telegram || providers?.telegramWidget"
        class="space-y-5"
      >
        <TelegramButton
          next="/app"
          size="xl"
          :answers="answers"
          @go="keepAnswers"
        />
        <USeparator :label="t('auth.or')" />
      </div>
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
        v-if="err('account')"
        :title="err('account')"
        color="error"
        variant="soft"
        icon="i-lucide-circle-alert"
      />
    </div>

    <div class="mt-10 flex items-center justify-between gap-3">
      <UButton
        v-if="step > 0"
        :label="t('onb.back')"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="outline"
        size="xl"
        @click="step--"
      />
      <UButton
        v-else
        :label="t('auth.haveAccount')"
        to="/login"
        color="neutral"
        variant="outline"
        size="xl"
      />
      <UButton
        :label="step === 3 ? t('onb.finish') : t('onb.next')"
        :trailing-icon="step === 3 ? 'i-lucide-check' : 'i-lucide-arrow-right'"
        size="xl"
        :loading="loading"
        data-testid="next"
        @click="next"
      />
    </div>
  </div>
</template>
