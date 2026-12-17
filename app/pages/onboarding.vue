<script setup lang="ts">
definePageMeta({ layout: false })
const { t } = useI18n()
const route = useRoute()
const { goal, isSample, save } = useGoal()
useSeoMeta({ title: () => t('onb.q1'), robots: 'noindex' })

const start = isSample.value ? null : goal.value
const fromQuery = isExamKey(route.query.exam) ? route.query.exam : null
const exams = ref<ExamKey[]>(fromQuery ? [fromQuery] : (start?.exams ?? []))
const name = ref(start?.name ?? '')
const grade = ref<number | null>(start?.grade ?? null)
const date = ref(start?.date ?? '')
const noDate = ref(false)
const target = ref<number | null>(start?.target ?? null)
const current = ref<number | null>(start?.current ?? null)

const onlyKids = computed(() => exams.value.length === 1 && exams.value[0] === 'kids')
const main = computed(() => examByKey(exams.value.find(e => e !== 'kids') ?? exams.value[0]))
const steps = computed(() => onlyKids.value ? 2 : 3)
const step = ref(1)
const grades = computed(() => onlyKids.value ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])

// Scores default to sensible marks on the exam's scale.
watch(main, (e) => {
  if (!e?.scale) return
  if (target.value === null || target.value > e.scale.max || target.value < e.scale.min) target.value = e.key === 'sat' ? 650 : 80
  if (current.value !== null && (current.value > e.scale.max || current.value < e.scale.min)) current.value = null
}, { immediate: true })

function toggle(k: ExamKey) {
  exams.value = exams.value.includes(k) ? exams.value.filter(x => x !== k) : [...exams.value, k]
}

const canNext = computed(() => step.value === 1 ? exams.value.length > 0 : step.value === 2 ? grade.value !== null : true)

function next() {
  if (!canNext.value) return
  if (step.value < steps.value) { step.value++; return }
  const first = exams.value.find(e => e !== 'kids') ?? exams.value[0]!
  save({
    exams: exams.value,
    exam: first,
    grade: grade.value ?? 11,
    date: noDate.value || !date.value ? null : date.value,
    target: main.value?.scale ? target.value : null,
    current: main.value?.scale ? current.value : null,
    name: name.value.trim().slice(0, 40)
  })
  navigateTo('/app')
}
const today = new Date().toISOString().slice(0, 10)
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-white text-ink">
    <header class="mx-auto flex w-full max-w-5xl items-center gap-4 px-4 py-4 sm:px-6">
      <AppLogo class="shrink-0" />
      <div
        class="mx-auto flex w-full max-w-xs gap-2"
        role="progressbar"
        :aria-valuenow="step"
        :aria-valuemax="steps"
        :aria-label="t('onb.step', { n: step, total: steps })"
      >
        <span
          v-for="i in steps"
          :key="i"
          class="h-2 flex-1 rounded-full transition-colors"
          :class="i <= step ? 'bg-dodger-500' : 'bg-dodger-100'"
        />
      </div>
      <LangSwitch class="shrink-0" />
    </header>

    <main class="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-32 pt-4 sm:px-6 sm:pt-8">
      <div class="text-center">
        <PikoMascot
          :mood="step === 1 ? 'wave' : step === 2 ? 'happy' : 'think'"
          :size="88"
          class="mx-auto"
        />
        <p class="mt-3 text-sm font-bold text-dodger-600">
          {{ t('onb.step', { n: step, total: steps }) }}
        </p>
        <h1 class="display mt-1 text-3xl sm:text-4xl">
          {{ step === 1 ? t('onb.q1') : step === 2 ? t('onb.q2') : t('onb.q3') }}
        </h1>
        <p
          v-if="step !== 2"
          class="mt-2 text-slate-600"
        >
          {{ step === 1 ? t('onb.q1d') : t('onb.q3d') }}
        </p>
      </div>

      <!-- 1. Exams -->
      <div
        v-if="step === 1"
        class="mt-8 grid gap-3"
        data-testid="onb-exams"
      >
        <button
          v-for="e in EXAMS"
          :key="e.key"
          type="button"
          class="flex items-center gap-4 rounded-2xl border-2 p-3.5 text-left transition"
          :class="exams.includes(e.key) ? 'border-dodger-500 bg-dodger-50 shadow-[0_4px_0_var(--color-dodger-500)]' : 'border-slate-200 bg-white shadow-[0_4px_0_var(--color-slate-200)] hover:border-dodger-300'"
          :aria-pressed="exams.includes(e.key)"
          :data-testid="`onb-exam-${e.key}`"
          @click="toggle(e.key)"
        >
          <span
            class="grid size-12 shrink-0 place-items-center rounded-xl"
            :class="e.tone"
          ><UIcon
            :name="e.icon"
            class="size-6"
          /></span>
          <span class="min-w-0 flex-1">
            <span class="block font-extrabold">{{ t(`exams.${e.key}.name`) }}</span>
            <span class="block text-sm text-slate-500">{{ t('exams.grades', { from: e.grades[0], to: e.grades[1] }) }}</span>
          </span>
          <span
            class="grid size-7 shrink-0 place-items-center rounded-lg border-2"
            :class="exams.includes(e.key) ? 'border-dodger-500 bg-dodger-500 text-white' : 'border-slate-300'"
          >
            <UIcon
              v-if="exams.includes(e.key)"
              name="i-lucide-check"
              class="size-4"
            />
          </span>
        </button>
      </div>

      <!-- 2. About you -->
      <div
        v-else-if="step === 2"
        class="mt-8 space-y-6"
      >
        <UFormField :label="t('onb.name')">
          <UInput
            v-model="name"
            :placeholder="t('onb.namePh')"
            size="xl"
            class="w-full"
            maxlength="40"
            autocomplete="given-name"
            data-testid="onb-name"
          />
        </UFormField>
        <div>
          <p class="mb-2 text-sm font-semibold">
            {{ t('onb.grade') }}
          </p>
          <div class="grid grid-cols-4 gap-2 sm:grid-cols-6">
            <button
              v-for="g in grades"
              :key="g"
              type="button"
              class="rounded-xl border-2 py-3 text-sm font-extrabold transition"
              :class="[grade === g ? 'border-dodger-500 bg-dodger-500 text-white' : 'border-slate-200 hover:border-dodger-300', g === 12 ? 'col-span-4 sm:col-span-6' : '']"
              :data-testid="`onb-grade-${g}`"
              @click="grade = g"
            >
              {{ g === 12 ? t('onb.leaver') : g }}
            </button>
          </div>
        </div>
        <p
          v-if="onlyKids"
          class="rounded-2xl bg-sun-100 p-4 text-sm font-semibold text-ink"
        >
          {{ t('onb.kidsNote') }}
        </p>
      </div>

      <!-- 3. Date and scores -->
      <div
        v-else
        class="mt-8 space-y-6"
      >
        <UFormField :label="t('onb.date')">
          <UInput
            v-model="date"
            type="date"
            :min="today"
            size="xl"
            class="w-full"
            :disabled="noDate"
            data-testid="onb-date"
          />
        </UFormField>
        <UCheckbox
          v-model="noDate"
          :label="t('onb.noDate')"
        />
        <template v-if="main?.scale">
          <UFormField :label="`${t('onb.target')} · ${t(`exams.${main.key}.name`)}`">
            <div class="flex items-center gap-4">
              <USlider
                v-model="target as number"
                :min="main.scale.min"
                :max="main.scale.max"
                :step="main.scale.step"
                class="flex-1"
              />
              <span class="tabular w-20 rounded-xl bg-sun-400 py-2 text-center text-lg font-black">{{ target }}{{ main.scale.unit }}</span>
            </div>
          </UFormField>
          <UFormField :label="t('onb.current')">
            <UInputNumber
              v-model="current"
              :min="main.scale.min"
              :max="main.scale.max"
              :step="main.scale.step"
              size="xl"
              class="w-full"
            />
          </UFormField>
        </template>
      </div>
    </main>

    <footer class="fixed inset-x-0 bottom-0 border-t-2 border-slate-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div class="mx-auto flex max-w-xl items-center gap-3 px-4 py-4 sm:px-6">
        <UButton
          v-if="step > 1"
          :label="t('onb.back')"
          variant="ghost"
          color="neutral"
          size="xl"
          icon="i-lucide-arrow-left"
          @click="step--"
        />
        <button
          type="button"
          class="btn-press ml-auto inline-flex min-w-44 items-center justify-center gap-2 rounded-2xl bg-dodger-600 px-6 py-3.5 text-lg font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="!canNext"
          data-testid="onb-next"
          @click="next"
        >
          {{ step < steps ? t('onb.next') : t('onb.finish') }}
          <UIcon
            name="i-lucide-arrow-right"
            class="size-5"
          />
        </button>
      </div>
    </footer>
  </div>
</template>
