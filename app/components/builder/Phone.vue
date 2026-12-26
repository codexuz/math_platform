<script setup lang="ts">
/**
 * The lesson on a phone, as learners meet it: the page /admin/preview/:id in a frame. It is really
 * played (videos, exercises, questions), and nothing is counted. `part` opens one part of it.
 */
const props = defineProps<{ lessonId: number, /** The id is a mock test's. */ mock?: boolean, part?: string | null }>()
const frame = useTemplateRef<HTMLIFrameElement>('frame')
const lang = ref<Lang3>('uz')
const tell = (m: Record<string, unknown>) => frame.value?.contentWindow?.postMessage({ preview: true, ...m }, location.origin)
const root = useTemplateRef<HTMLElement>('root')
function open(part: string | null) {
  tell({ part })
  // On a small screen the phone is below the list of parts.
  if (!matchMedia('(min-width: 64rem)').matches) root.value?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}
watch(() => props.part, p => open(p ?? null))
watch(lang, l => tell({ lang: l }))
defineExpose({ open })
const src = computed(() => `/admin/preview/${props.lessonId}${props.mock ? '?mock=1' : ''}`)
/** Asked for before the frame was ready. */
function loaded() {
  if (props.part) open(props.part)
}
const LANGS3 = [{ value: 'uz' as const, name: 'Uzbek', filled: true }, { value: 'ru' as const, name: 'Russian', filled: true }, { value: 'en' as const, name: 'English', filled: true }]
</script>

<template>
  <div
    ref="root"
    class="flex scroll-mt-4 flex-col items-center gap-3"
  >
    <div class="w-full max-w-[24rem] rounded-[2.75rem] border-2 border-neutral-700 bg-neutral-950 p-2.5 shadow-lg">
      <iframe
        ref="frame"
        :src="src"
        title="The lesson on a phone"
        class="block h-[min(46rem,calc(100dvh-13rem))] min-h-120 w-full rounded-[2.1rem] bg-default"
        data-testid="phone"
        @load="loaded"
      />
    </div>
    <div class="flex items-center gap-2 text-sm text-muted">
      Learner’s language
      <BuilderLangs
        v-model="lang"
        :items="LANGS3"
        label="Preview"
      />
    </div>
  </div>
</template>
