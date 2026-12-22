<script setup lang="ts">
/**
 * How much of the course is in Russian and English, and a button that has AI write the rest. The
 * work goes on when this window is closed; opened again, it shows how far it is.
 */
const props = defineProps<{ courseId: number }>()
const emit = defineEmits<{ close: [] }>()
const { ok, fail } = useAdminToast()
const attempt = useTry()
const url = `/api/admin/courses/${props.courseId}/translate`
interface State { total: number, byHand: number, into: { lang: 'ru' | 'en', missing: number }[], jobId: number | null, ai: boolean }
const state = ref<State | null>(null)
const progress = ref<number | null>(null)
const starting = ref(false)
const share = (missing: number) => (state.value?.total ? Math.floor((1 - missing / state.value.total) * 100) : 100)
const missing = computed(() => state.value?.into.reduce((n, l) => n + l.missing, 0) ?? 0)

let timer: ReturnType<typeof setTimeout> | undefined
let gone = false
async function follow(id: number) {
  progress.value ??= 0
  const job = await $fetch<{ status: string, progress: number, error: string | null, result: { translated?: number, failed?: string[] } | null }>(`/api/admin/jobs/${id}`).catch(() => null)
  if (gone) return
  if (job && (job.status === 'done' || job.status === 'failed')) {
    progress.value = null
    if (job.status === 'failed') fail({ data: { statusMessage: job.error ?? undefined } })
    else {
      ok(`${plural(job.result?.translated ?? 0, 'text')} translated. Read through them when you can.`)
      if (job.result?.failed?.length) fail({ data: { statusMessage: `Some texts could not be translated. ${job.result.failed[0]}` } })
    }
    return load()
  }
  if (job) progress.value = job.progress
  timer = setTimeout(follow, 2000, id)
}
async function load() {
  state.value = await attempt(() => $fetch<State>(url)) ?? state.value
  if (state.value?.jobId) await follow(state.value.jobId)
}
onMounted(load)
onBeforeUnmount(() => {
  gone = true
  clearTimeout(timer)
})
async function start() {
  starting.value = true
  const r = await attempt(() => $fetch<{ jobId: number }>(url, { method: 'POST' }))
  starting.value = false
  if (r) await follow(r.jobId)
}
</script>

<template>
  <UModal
    title="Translate with AI"
    description="Titles, lectures, exercises and questions, from Uzbek. Only what is empty is filled in: your own translations stay."
    :close="{ onClick: () => emit('close') }"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <USkeleton
        v-if="!state"
        class="h-28 rounded-xl"
      />
      <div
        v-else
        class="space-y-5"
        data-testid="translate"
      >
        <div
          v-for="l in state.into"
          :key="l.lang"
          class="space-y-1.5"
        >
          <p class="flex justify-between gap-3 text-sm">
            <span class="font-medium text-highlighted">{{ languageOf(l.lang).name }}</span>
            <span class="text-muted tabular">{{ l.missing ? `${state.total - l.missing} of ${plural(state.total, 'text')}` : 'All of it' }}</span>
          </p>
          <UProgress
            :model-value="share(l.missing)"
            :color="l.missing ? 'primary' : 'success'"
            :aria-label="`${languageOf(l.lang).name}: ${share(l.missing)}%`"
          />
        </div>
        <p
          v-if="state.byHand"
          class="text-sm text-muted"
        >
          {{ plural(state.byHand, 'question is', 'questions are') }} answered with an Uzbek word, so {{ state.byHand === 1 ? 'it is' : 'they are' }} left for you to translate.
        </p>
        <p
          v-if="!state.ai"
          class="text-sm"
        >
          AI is off. <NuxtLink
            to="/admin/ai"
            class="font-medium text-primary underline"
          >Choose a provider and enter its key</NuxtLink> first.
        </p>
        <p
          v-if="progress !== null"
          class="text-sm text-muted"
          role="status"
        >
          Translating, {{ progress }}% done. You can close this window: the work goes on.
        </p>
      </div>
    </template>
    <template #footer>
      <UButton
        label="Close"
        color="neutral"
        variant="ghost"
        @click="emit('close')"
      />
      <UButton
        icon="i-lucide-sparkles"
        :label="missing ? `Translate ${plural(missing, 'text')}` : 'Nothing left to translate'"
        :loading="starting || progress !== null"
        :disabled="!state?.ai || !missing"
        data-testid="translate-start"
        @click="start"
      />
    </template>
  </UModal>
</template>
