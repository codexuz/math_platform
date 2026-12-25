<script setup lang="ts">
/**
 * "Böta ustoz", the AI tutor. Floating: a round button in the corner that opens a docked chat
 * (full screen on phones). Page: the chat fills its container (the AI ustoz page). Replies stream in
 * as they are written; video moments such as [3:15] become buttons that play the lesson video.
 */
const props = withDefaults(defineProps<{
  place: TutorPlace
  /** On a question: whether the student has answered it (other suggestions then). */
  answered?: boolean
  /** Whether [m:ss] in replies can play a video here. */
  moments?: boolean
  variant?: 'float' | 'page'
  /** Floating: show the round corner button (off where the page opens the chat itself, via v-model:open). */
  fab?: boolean
  /** Floating: sit higher, above a page's own bottom bar (practice). */
  lift?: boolean
  /** On a focused player page there is no phone tab bar: the button sits lower and, on phones, drops its label. */
  shell?: boolean
  /** The corner button is for wide screens only: on phones the page has its own. */
  wideFab?: boolean
}>(), { answered: false, moments: false, variant: 'float', fab: true, lift: false, shell: false, wideFab: false })
const emit = defineEmits<{ seek: [at: number] }>()

const { t, locale } = useI18n()
const status = useState<TutorStatus | null>('tutor-status', () => null)
const opened = defineModel<boolean>('open', { default: false })
const open = computed({ get: () => props.variant === 'page' || opened.value, set: (v) => { opened.value = v } })
const wide = ref(false)
const messages = ref<(TutorMessage & { pending?: boolean, failed?: boolean })[]>([])
const loadedFor = ref<string | null>(null)
const loading = ref(false)
const text = ref('')
const image = ref<string | null>(null)
const sending = ref(false)
const problem = ref<string | null>(null)
const list = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const thread = computed(() => tutorThread(props.place))
const query = computed(() => tutorQuery(props.place))

onMounted(async () => {
  if (!status.value) status.value = await $fetch<TutorStatus>('/api/tutor/status').catch(() => ({ enabled: false, left: 0, limit: 0 }))
  if (open.value) load()
})

async function load() {
  if (loadedFor.value === thread.value) return
  const key = thread.value
  loading.value = true
  problem.value = null
  try {
    const r = await $fetch<TutorStatus & { messages: TutorMessage[] }>('/api/tutor/thread', { query: query.value })
    if (key !== thread.value) return
    messages.value = r.messages
    status.value = { enabled: r.enabled, left: r.left, limit: r.limit }
    loadedFor.value = key
    scrollDown(false)
  } catch (e) {
    problem.value = errorText(e)
  } finally {
    loading.value = false
  }
}

// Another question in practice is another chat.
watch(thread, () => {
  messages.value = []
  loadedFor.value = null
  if (open.value) load()
})
watch(open, (v) => {
  if (v) load()
})

function scrollDown(smooth = true) {
  nextTick(() => list.value?.scrollTo({ top: list.value.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }))
}

const REASONS = ['ai_off', 'daily_limit', 'rate_limited', 'exam_running', 'premium', 'bad_image', 'empty']
function errorText(e: unknown) {
  const msg = (e as { statusMessage?: string, data?: { statusMessage?: string } }).data?.statusMessage ?? (e as { statusMessage?: string }).statusMessage
  return msg && REASONS.includes(msg) ? t(`tutor.err.${msg}`) : t('tutor.err.other')
}

async function send(preset?: string) {
  const body = (preset ?? text.value).trim()
  if ((!body && !image.value) || sending.value) return
  const photo = image.value
  problem.value = null
  sending.value = true
  const now = new Date().toISOString()
  messages.value.push({ id: -Date.now(), role: 'user', content: body, image: !!photo, at: now })
  const reply = reactive({ id: -Date.now() - 1, role: 'assistant' as const, content: '', image: false, at: now, pending: true, failed: false })
  messages.value.push(reply)
  text.value = ''
  image.value = null
  scrollDown()
  try {
    const res = await fetch('/api/tutor/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ place: props.place, text: body, image: photo, lang: locale.value })
    })
    if (!res.ok || !res.body) {
      const j = await res.json().catch(() => ({})) as { statusMessage?: string }
      throw Object.assign(new Error('tutor'), { statusMessage: j.statusMessage })
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
    let buf = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buf += value
      let nl = buf.indexOf('\n')
      while (nl >= 0) {
        const line = buf.slice(0, nl)
        buf = buf.slice(nl + 1)
        nl = buf.indexOf('\n')
        if (!line.trim()) continue
        const o = JSON.parse(line) as { t?: string, done?: boolean, id?: number, left?: number, error?: string }
        if (o.t) {
          reply.content += o.t
          scrollDown(false)
        }
        if (o.left !== undefined && status.value) status.value.left = o.left
        if (o.id) reply.id = o.id
        if (o.error) reply.failed = true
      }
    }
  } catch (e) {
    messages.value = messages.value.filter(m => m !== reply && m.id !== reply.id)
    // Give the words back, so nothing typed is lost.
    const mine = messages.value.pop()
    if (mine && !text.value) text.value = mine.content
    if (photo && !image.value) image.value = photo
    problem.value = errorText(e)
  } finally {
    reply.pending = false
    sending.value = false
    scrollDown()
  }
}

async function clear() {
  try {
    await $fetch('/api/tutor/thread', { method: 'DELETE', query: query.value })
    messages.value = []
    problem.value = null
  } catch (e) {
    problem.value = errorText(e)
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    send()
  }
}

/** A photo shrunk to at most 1280 px on its longer side, as a JPEG data: URL. */
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k)
  c.height = Math.round(bmp.height * k)
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.fillRect(0, 0, c.width, c.height)
  g.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close()
  return c.toDataURL('image/jpeg', 0.85)
}
async function attach(file: File | null | undefined) {
  if (!file || !file.type.startsWith('image/')) return
  try {
    image.value = await shrink(file)
    problem.value = null
  } catch {
    problem.value = t('tutor.err.bad_image')
  }
}
function onPick(e: Event) {
  const input = e.target as HTMLInputElement
  attach(input.files?.[0])
  input.value = ''
}
function onPaste(e: ClipboardEvent) {
  const file = [...(e.clipboardData?.files ?? [])].find(f => f.type.startsWith('image/'))
  if (file) {
    e.preventDefault()
    attach(file)
  }
}

const suggestions = computed(() => {
  if (props.place.ctx === 'lesson') return [t('tutor.ask.lessonWhat'), ...(props.moments ? [t('tutor.ask.lessonProblem')] : []), t('tutor.ask.lessonSimilar')]
  if (props.place.ctx === 'question') {
    return props.answered
      ? [t('tutor.ask.whyWrong'), t('tutor.ask.steps'), t('tutor.ask.similar')]
      : [t('tutor.ask.start'), t('tutor.ask.hint'), t('tutor.ask.kind')]
  }
  return [t('tutor.ask.fractions'), t('tutor.ask.logic'), t('tutor.ask.photo')]
})
const greeting = computed(() => t(props.place.ctx === 'lesson' ? (props.moments ? 'tutor.helloLesson' : 'tutor.helloNotes') : props.place.ctx === 'question' ? 'tutor.helloQuestion' : 'tutor.hello'))
const PLAY = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>'
const MOMENT = 'mx-0.5 inline-flex translate-y-px items-center gap-1 rounded-md bg-primary/12 px-1.5 py-0.5 text-xs font-bold text-primary tabular-nums transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-primary'
/**
 * A reply as HTML: formulas and **bold** over the whole text first (a moment may sit inside bold),
 * then each [m:ss] becomes a button; clicks reach `onReplyClick`.
 */
function replyHtml(s: string) {
  if (!props.moments) return renderMathText(s)
  const pieces = tutorPieces(s)
  const html = renderMathText(pieces.map((p, i) => ('text' in p ? p.text : `@@M${i}@@`)).join(''))
  return html.replace(/@@M(\d+)@@/g, (_, i: string) => {
    const p = pieces[Number(i)]
    if (!p || 'text' in p) return ''
    return `<button type="button" class="${MOMENT}" data-at="${p.at}" data-testid="tutor-moment" aria-label="${t('tutor.playAt', { at: p.label })}">${PLAY}${p.label}</button>`
  })
}
function onReplyClick(e: MouseEvent) {
  const at = (e.target as HTMLElement).closest<HTMLElement>('[data-at]')?.dataset.at
  if (at !== undefined) emit('seek', Number(at))
}
const out = computed(() => !!status.value && status.value.left <= 0)
const panelClass = computed(() => {
  if (props.variant === 'page') return 'h-full w-full rounded-xl border border-default'
  return [
    'fixed inset-0 z-50 sm:inset-auto sm:end-6 sm:rounded-xl sm:border sm:border-default sm:shadow-2xl',
    props.lift ? 'sm:bottom-28' : 'sm:bottom-6',
    wide.value
      ? (props.lift ? 'sm:h-[calc(100dvh-9.5rem)]' : 'sm:h-[calc(100dvh-3rem)]') + ' sm:w-[min(48rem,calc(100vw-3rem))]'
      : (props.lift ? 'sm:h-[min(36rem,calc(100dvh-9.5rem))]' : 'sm:h-[min(40rem,calc(100dvh-3rem))]') + ' sm:w-[25rem]'
  ]
})
</script>

<template>
  <ClientOnly>
    <template v-if="status?.enabled">
      <Teleport
        to="body"
        :disabled="variant === 'page'"
      >
        <!-- The round button in the corner, above the phone tab bar. -->
        <button
          v-if="variant === 'float' && fab && !open"
          type="button"
          :class="[wideFab && 'max-sm:hidden', shell ? 'bottom-[calc(env(safe-area-inset-bottom)+1rem)] pe-2 sm:pe-4' : 'bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] pe-4']"
          :aria-label="t('tutor.cta')"
          class="fixed end-4 z-40 flex items-center gap-2 rounded-full bg-inverted py-2 ps-2 text-inverted shadow-lg ring-1 ring-black/5 transition-transform duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-0 sm:end-6 lg:bottom-6"
          data-testid="tutor-open"
          @click="open = true"
        >
          <img
            src="/img/prep/mascot-pencil.webp"
            alt=""
            class="size-9 rounded-full bg-warning/25 object-contain p-0.5"
          >
          <span
            class="text-sm font-bold"
            :class="shell && 'max-sm:sr-only'"
          >{{ t('tutor.cta') }}</span>
        </button>

        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-3"
          leave-active-class="transition duration-150 ease-in"
          leave-to-class="opacity-0 translate-y-3"
        >
          <section
            v-if="open"
            :class="panelClass"
            class="flex flex-col overflow-hidden bg-default"
            role="dialog"
            :aria-label="t('tutor.name')"
            data-testid="tutor-panel"
          >
            <header class="flex shrink-0 items-center gap-3 border-b border-default px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-3">
              <img
                src="/img/prep/mascot-pencil.webp"
                alt=""
                class="size-10 shrink-0 rounded-full bg-warning/20 object-contain p-0.5"
              >
              <div class="min-w-0 flex-1">
                <p class="truncate font-bold text-highlighted">
                  {{ t('tutor.name') }}
                </p>
                <p class="flex items-center gap-1.5 text-xs text-muted">
                  <span class="size-2 rounded-full bg-success" />
                  {{ t('tutor.live') }}
                </p>
              </div>
              <UButton
                v-if="messages.length"
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="ghost"
                :aria-label="t('tutor.clear')"
                :disabled="sending"
                data-testid="tutor-clear"
                @click="clear"
              />
              <UButton
                v-if="variant === 'float'"
                :icon="wide ? 'i-lucide-minimize-2' : 'i-lucide-maximize-2'"
                color="neutral"
                variant="ghost"
                class="max-sm:hidden"
                :aria-label="t(wide ? 'tutor.shrink' : 'tutor.expand')"
                @click="wide = !wide"
              />
              <UButton
                v-if="variant === 'float'"
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                :aria-label="t('common.close')"
                data-testid="tutor-close"
                @click="open = false"
              />
            </header>

            <div
              ref="list"
              class="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
              aria-live="polite"
            >
              <div class="flex items-end gap-2">
                <div class="max-w-[85%] rounded-2xl rounded-bl-md bg-elevated px-3.5 py-2.5 text-sm text-default">
                  {{ greeting }}
                </div>
              </div>

              <div
                v-if="loading"
                class="flex justify-center py-4"
              >
                <UIcon
                  name="i-lucide-loader-circle"
                  class="size-5 animate-spin text-muted"
                />
              </div>

              <div
                v-for="m in messages"
                :key="m.id"
                class="flex"
                :class="m.role === 'user' ? 'justify-end' : 'justify-start'"
              >
                <div
                  v-if="m.role === 'user'"
                  class="max-w-[85%] space-y-1 rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-inverted"
                  data-testid="tutor-mine"
                >
                  <p
                    v-if="m.image"
                    class="flex items-center gap-1.5 text-xs font-semibold opacity-90"
                  >
                    <UIcon
                      name="i-lucide-image"
                      class="size-4"
                    />{{ t('tutor.photo') }}
                  </p>
                  <p
                    v-if="m.content"
                    class="break-words whitespace-pre-wrap"
                  >
                    {{ m.content }}
                  </p>
                </div>
                <div
                  v-else
                  class="tutor-reply max-w-[90%] rounded-2xl rounded-bl-md bg-elevated px-3.5 py-2.5 text-sm text-default"
                  data-testid="tutor-reply"
                >
                  <span
                    v-if="m.pending && !m.content"
                    class="flex gap-1 py-1.5"
                    :aria-label="t('tutor.typing')"
                  >
                    <span class="size-1.5 animate-pulse rounded-full bg-muted" />
                    <span class="size-1.5 animate-pulse rounded-full bg-muted [animation-delay:150ms]" />
                    <span class="size-1.5 animate-pulse rounded-full bg-muted [animation-delay:300ms]" />
                  </span>
                  <div
                    v-if="m.content"
                    class="leading-relaxed"
                    @click="onReplyClick"
                    v-html="replyHtml(m.content)"
                  />
                  <p
                    v-if="m.failed"
                    class="mt-1 text-xs text-error"
                  >
                    {{ t('tutor.err.cut') }}
                  </p>
                </div>
              </div>

              <div
                v-if="!messages.length && !loading"
                class="flex flex-wrap gap-2 pt-1"
              >
                <button
                  v-for="s in suggestions"
                  :key="s"
                  type="button"
                  class="rounded-full border border-primary/30 bg-primary/6 px-3 py-1.5 text-start text-sm font-medium text-primary transition-colors hover:bg-primary/12 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
                  :disabled="sending || out"
                  data-testid="tutor-suggestion"
                  @click="send(s)"
                >
                  {{ s }}
                </button>
              </div>
            </div>

            <footer class="shrink-0 space-y-2 border-t border-default px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <UAlert
                v-if="problem || out"
                :description="problem ?? t('tutor.err.daily_limit')"
                color="warning"
                variant="subtle"
                icon="i-lucide-info"
                class="shrink-0"
                data-testid="tutor-problem"
              />
              <div
                v-if="image"
                class="relative inline-block"
              >
                <img
                  :src="image"
                  alt=""
                  class="h-16 rounded-lg border border-default object-cover"
                >
                <button
                  type="button"
                  class="absolute -end-2 -top-2 grid size-6 place-items-center rounded-full bg-inverted text-inverted shadow"
                  :aria-label="t('tutor.removePhoto')"
                  @click="image = null"
                >
                  <UIcon
                    name="i-lucide-x"
                    class="size-3.5"
                  />
                </button>
              </div>
              <div class="flex items-end gap-2 rounded-xl border border-default bg-elevated/50 p-1.5 focus-within:border-primary">
                <UButton
                  icon="i-lucide-camera"
                  color="neutral"
                  variant="ghost"
                  :aria-label="t('tutor.addPhoto')"
                  :disabled="sending || out"
                  @click="fileInput?.click()"
                />
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/*"
                  class="hidden"
                  data-testid="tutor-file"
                  @change="onPick"
                >
                <UTextarea
                  v-model="text"
                  :placeholder="t('tutor.placeholder')"
                  :rows="1"
                  autoresize
                  :maxrows="5"
                  :maxlength="TUTOR_TEXT_MAX"
                  variant="none"
                  class="min-w-0 flex-1"
                  :ui="{ base: 'px-1 py-1.5 text-base sm:text-sm' }"
                  :disabled="out"
                  data-testid="tutor-input"
                  @keydown="onKey"
                  @paste="onPaste"
                />
                <UButton
                  icon="i-lucide-arrow-up"
                  :loading="sending"
                  :disabled="(!text.trim() && !image) || out"
                  :aria-label="t('tutor.send')"
                  class="rounded-lg"
                  data-testid="tutor-send"
                  @click="send()"
                />
              </div>
              <p class="flex justify-between gap-2 px-1 text-xs text-dimmed">
                <span>{{ t('tutor.mayErr') }}</span>
                <span
                  v-if="status"
                  class="shrink-0 tabular-nums"
                  data-testid="tutor-left"
                >{{ t('tutor.left', { n: status.left }) }}</span>
              </p>
            </footer>
          </section>
        </Transition>
      </Teleport>
    </template>
    <UEmpty
      v-else-if="variant === 'page' && status"
      icon="i-lucide-sparkles"
      :title="t('tutor.offTitle')"
      :description="t('tutor.offDesc')"
    />
  </ClientOnly>
</template>

<style scoped>
.tutor-reply :deep(.katex) { font-size: 1.05em; }
</style>
