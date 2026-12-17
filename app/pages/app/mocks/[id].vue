<script setup lang="ts">
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const id = Number(route.params.id)
const showError = useApiError()
const toast = useToast()

const { data, error } = await useFetch<AttemptView>(`/api/attempts/${id}`, { query: { lang: locale } })
if (error.value || data.value?.mode !== 'mock') throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
if (data.value?.finished) await navigateTo(`/app/results/${id}`, { replace: true })
useSeoMeta({ title: () => data.value?.title || t('app.mocks'), robots: 'noindex' })

const questions = computed(() => data.value?.questions ?? [])
const givens = ref<Record<number, Given | null>>({})
const flags = ref<Record<number, boolean>>({})
for (const a of data.value?.answers ?? []) {
  givens.value[a.questionId] = a.given
  flags.value[a.questionId] = a.flagged
}
const index = ref(0)
const current = computed(() => questions.value[index.value])
const answer = computed({
  get: () => (current.value ? givens.value[current.value.id] ?? null : null),
  set: (v) => {
    if (!current.value) return
    givens.value[current.value.id] = v
    queueSave(current.value.id)
  }
})
const answered = computed(() => questions.value.filter(q => !isBlank(givens.value[q.id])).length)
const flaggedCount = computed(() => questions.value.filter(q => flags.value[q.id]).length)

// Saving: answers are sent shortly after they change, and before leaving a question.
const dirty = new Set<number>()
const saving = ref(false)
const lastSaved = ref<number | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null
function queueSave(qid: number) {
  dirty.add(qid)
  if (timer) clearTimeout(timer)
  timer = setTimeout(flush, 800)
}
async function flush() {
  if (timer) { clearTimeout(timer); timer = null }
  const ids = [...dirty]
  dirty.clear()
  for (const qid of ids) {
    saving.value = true
    try {
      await $fetch(`/api/attempts/${id}/answer`, { method: 'POST', body: { questionId: qid, given: givens.value[qid] ?? null, flagged: !!flags.value[qid] } })
      lastSaved.value = Date.now()
    } catch (e) {
      const code = (e as { data?: { statusMessage?: string } }).data?.statusMessage
      if (code === 'time_up' || code === 'finished') return navigateTo(`/app/results/${id}`, { replace: true })
      dirty.add(qid)
      showError(e)
    } finally {
      saving.value = false
    }
  }
}
function go(i: number) {
  if (i < 0 || i >= questions.value.length) return
  flush()
  index.value = i
  navOpen.value = false
}
function toggleFlag() {
  if (!current.value) return
  flags.value[current.value.id] = !flags.value[current.value.id]
  queueSave(current.value.id)
}

// Timer: the server's clock decides; we only keep the offset.
const offset = data.value ? Date.parse(data.value.now) - Date.now() : 0
const deadline = data.value?.deadline ? Date.parse(data.value.deadline) : null
const now = ref(Date.now() + offset)
const left = computed(() => (deadline ? Math.max(0, deadline - now.value) : 0))
const clock = computed(() => {
  const s = Math.floor(left.value / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
})
const low = computed(() => left.value < 10 * 60_000)
let warned = false
let tick: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  tick = setInterval(() => {
    now.value = Date.now() + offset
    if (!warned && deadline && left.value < 5 * 60_000 && left.value > 0) {
      warned = true
      toast.add({ title: t('run.fiveMin'), color: 'warning', icon: 'i-lucide-alarm-clock' })
    }
    if (deadline && left.value <= 0 && !finishing.value) finish()
  }, 1000)
  window.addEventListener('beforeunload', onUnload)
})
onBeforeUnmount(() => {
  if (tick) clearInterval(tick)
  window.removeEventListener('beforeunload', onUnload)
  flush()
})
function onUnload(e: BeforeUnloadEvent) {
  if (dirty.size) e.preventDefault()
}

const finishOpen = ref(false)
const finishing = ref(false)
async function finish() {
  finishing.value = true
  try {
    await flush()
    await $fetch(`/api/attempts/${id}/finish`, { method: 'POST' })
    refreshNuxtData(['me', 'home'])
    await navigateTo(`/app/results/${id}`, { replace: true })
  } catch (e) {
    showError(e)
    finishing.value = false
  }
}

const navOpen = ref(false)
function cellColor(q: PublicQuestion, i: number) {
  if (i === index.value) return { color: 'primary' as const, variant: 'solid' as const }
  if (flags.value[q.id]) return { color: 'warning' as const, variant: 'soft' as const }
  if (!isBlank(givens.value[q.id])) return { color: 'success' as const, variant: 'soft' as const }
  return { color: 'neutral' as const, variant: 'outline' as const }
}
const typeLabel = computed(() => (current.value ? t(`run.type.${current.value.type}`) : ''))
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-muted">
    <div class="sticky top-0 z-10 border-b border-default bg-default">
      <UContainer class="flex h-16 max-w-7xl items-center gap-3">
        <AppLogo
          compact
          to=""
        />
        <span class="min-w-0 flex-1 truncate font-semibold text-highlighted">{{ data?.title }}</span>
        <UBadge
          :label="clock"
          icon="i-lucide-timer"
          size="xl"
          :color="low ? 'error' : 'neutral'"
          variant="soft"
          class="tabular"
          data-testid="timer"
        />
        <UButton
          icon="i-lucide-grid-3x3"
          color="neutral"
          variant="outline"
          class="lg:hidden"
          :aria-label="t('run.navigator')"
          @click="navOpen = true"
        />
        <UButton
          :label="t('run.finish')"
          color="success"
          class="hidden sm:inline-flex"
          data-testid="finish"
          @click="finishOpen = true"
        />
      </UContainer>
    </div>

    <UContainer class="grid w-full max-w-7xl flex-1 gap-6 py-6 lg:grid-cols-[1fr_20rem]">
      <UCard
        v-if="current"
        class="self-start"
        :ui="{ body: 'sm:p-8' }"
      >
        <template #header>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-lg font-bold text-highlighted">{{ t('run.question', { n: index + 1 }) }}</span>
            <UBadge
              :label="typeLabel"
              color="neutral"
              variant="subtle"
            />
            <UButton
              :label="flags[current.id] ? t('run.flagged') : t('run.flag')"
              icon="i-lucide-flag"
              size="sm"
              :color="flags[current.id] ? 'warning' : 'neutral'"
              :variant="flags[current.id] ? 'soft' : 'ghost'"
              class="ms-auto"
              data-testid="flag"
              @click="toggleFlag"
            />
          </div>
        </template>
        <QuestionView
          :key="current.id"
          v-model="answer"
          :question="current"
        />
        <template #footer>
          <div class="flex items-center justify-between gap-2">
            <UButton
              :label="t('run.prev')"
              icon="i-lucide-arrow-left"
              color="neutral"
              variant="outline"
              :disabled="index === 0"
              @click="go(index - 1)"
            />
            <span class="text-xs text-muted">{{ saving ? t('run.saving') : lastSaved ? t('run.saved') : '' }}</span>
            <UButton
              v-if="index < questions.length - 1"
              :label="t('run.next')"
              trailing-icon="i-lucide-arrow-right"
              data-testid="run-next"
              @click="go(index + 1)"
            />
            <UButton
              v-else
              :label="t('run.finish')"
              color="success"
              @click="finishOpen = true"
            />
          </div>
        </template>
      </UCard>

      <UCard
        class="hidden self-start lg:sticky lg:top-22 lg:block"
        :ui="{ body: 'space-y-4' }"
      >
        <MockNavigator
          :questions="questions"
          :cell="cellColor"
          :answered="answered"
          :flagged="flaggedCount"
          @go="go"
        />
        <UButton
          :label="t('run.finish')"
          color="success"
          size="lg"
          block
          @click="finishOpen = true"
        />
      </UCard>
    </UContainer>

    <USlideover
      v-model:open="navOpen"
      :title="t('run.navigator')"
      side="right"
    >
      <template #body>
        <MockNavigator
          :questions="questions"
          :cell="cellColor"
          :answered="answered"
          :flagged="flaggedCount"
          @go="go"
        />
      </template>
      <template #footer>
        <UButton
          :label="t('run.finish')"
          color="success"
          size="lg"
          block
          @click="navOpen = false; finishOpen = true"
        />
      </template>
    </USlideover>

    <UModal
      v-model:open="finishOpen"
      :title="t('run.finishTitle')"
      :description="questions.length - answered ? t('run.unanswered', { n: questions.length - answered }) : t('run.allAnswered')"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            :label="t('run.keepWorking')"
            color="neutral"
            variant="ghost"
            @click="finishOpen = false"
          />
          <UButton
            :label="t('run.finishConfirm')"
            color="success"
            :loading="finishing"
            data-testid="finish-confirm"
            @click="finish"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
