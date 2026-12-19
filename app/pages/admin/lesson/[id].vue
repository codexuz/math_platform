<script setup lang="ts">
/**
 * The lesson (topic) editor, laid out like the student's lesson player (`PlayerShell`): the
 * heading card (title, summary), its settings, the topic's problems from the bank, then its video
 * lesson as one card per step in order: videos (upload or link, with problem markers), notes and
 * files. The bar shows how many steps are ready to save; Save and Preview sit in the header.
 */
definePageMeta({ layout: false, middleware: 'admin' })
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { ok, fail } = useAdminToast()

interface Loaded {
  lesson: { id: number, courseId: number, section: string | null, title: Localized, summary: Localized | null, questionIds: number[], premium: boolean, assessment: boolean, status: 'draft' | 'published', durationSec: number }
  course: { id: number, slug: string, title: string }
  blocks: { id: number, data: BlockData }[]
  media: Record<number, MediaItem>
  questions: Record<number, QuestionBrief>
}
const { data, error, refresh } = await useFetch<Loaded>(() => `/api/admin/lessons/${id.value}`)
if (error.value) throw createError({ statusCode: 404, statusMessage: 'No such lesson' })
useSeoMeta({ title: () => `${data.value?.lesson.title.uz ?? 'Lesson'} · Admin`, robots: 'noindex' })

const LANGS: { key: Lang3, label: string }[] = [{ key: 'uz', label: 'O‘zbekcha' }, { key: 'ru', label: 'Русский' }, { key: 'en', label: 'English' }]
const lang = ref<Lang3>('uz')
const form = ref({ title: loc3(null), section: '', summary: loc3(null), questionIds: [] as number[], premium: false, assessment: false, status: 'draft' as 'draft' | 'published' })
const blocks = ref<BlockItem[]>([])
const media = ref<Record<number, MediaItem>>({})
const questions = ref<Record<number, QuestionBrief>>({})
const snapshot = ref('')
const state = () => JSON.stringify([form.value, blocks.value.map(b => [b.id, b.data])])
function fill() {
  const d = data.value
  if (!d) return
  resetFormKeys()
  form.value = { title: loc3(d.lesson.title), section: d.lesson.section ?? '', summary: loc3(d.lesson.summary), questionIds: [...d.lesson.questionIds], premium: d.lesson.premium, assessment: d.lesson.assessment, status: d.lesson.status }
  blocks.value = d.blocks.map(b => ({ key: formKey(), id: b.id, data: blockForm(b.data) }))
  media.value = { ...d.media }
  questions.value = { ...d.questions }
  snapshot.value = state()
}
fill()
const dirty = computed(() => snapshot.value !== state())
if (import.meta.client) {
  const warn = (e: BeforeUnloadEvent) => { if (dirty.value) e.preventDefault() }
  onMounted(() => window.addEventListener('beforeunload', warn))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))
}
onBeforeRouteLeave(() => (dirty.value ? window.confirm('Leave without saving your changes?') : true))

// Blocks, named and drawn as in the player.
const KIND = {
  video: { label: 'Video', step: 'Video lesson', icon: 'i-lucide-circle-play', hint: 'An upload or a YouTube / Vimeo link, with problem markers' },
  text: { label: 'Note', step: 'Note', icon: 'i-lucide-notebook-text', hint: 'A rule or a worked example, with formulas and pictures' },
  file: { label: 'File', step: 'File', icon: 'i-lucide-paperclip', hint: 'A PDF or worksheet to open or download' }
} as const
const problems = (b: BlockItem) => blockOut(b.data)
const ready = computed(() => blocks.value.filter(b => !('error' in problems(b))).length)
const issue = (b: BlockItem) => {
  const r = problems(b)
  return 'error' in r ? r.error.charAt(0).toUpperCase() + r.error.slice(1) : ''
}
const localText = (l: Loc3) => l[lang.value].trim() || l.uz.trim()
/** The card's title as in the player: the step's own title, else (dimmed) the name of its kind. */
function blockTitle(b: BlockItem) {
  const d = b.data
  const own = d.kind === 'text' ? '' : localText(d.title)
  return own ? { text: own, named: true } : { text: d.kind === 'text' ? 'Note' : `Untitled ${KIND[d.kind].label.toLowerCase()}`, named: false }
}
const crumbs = computed(() => [
  { label: 'Lessons', to: '/admin/lessons' },
  { label: data.value?.course.title ?? '', to: `/admin/lessons/${data.value?.course.id}` },
  { label: form.value.title.uz || 'Lesson' }
])
const back = () => navigateTo(`/admin/lessons/${data.value?.course.id}`)
function addBlock(kind: BlockKind) {
  blocks.value.push({ key: formKey(), data: emptyBlock(kind) })
  nextTick(() => document.getElementById(`block-${blocks.value.at(-1)?.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
}
function moveBlock(i: number, d: number) {
  const j = i + d
  const list = blocks.value
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
}
const removing = ref<number | null>(null)
function removeBlock(i: number) {
  blocks.value.splice(i, 1)
  removing.value = null
}
function addMedia(m: MediaItem) {
  media.value[m.id] = m
}
function addQuestions(rows: QuestionBrief[]) {
  for (const r of rows) questions.value[r.id] = { id: r.id, status: r.status, stem: r.stem }
}
async function lookup(ids: number[]) {
  try {
    const r = await $fetch<{ items: QuestionBrief[] }>('/api/admin/questions', { query: { ids: ids.join(','), pageSize: 100 } })
    addQuestions(r.items)
  } catch (e) {
    fail(e)
  }
}
const filePicking = ref<number | null>(null)
const filePickerOpen = computed({ get: () => filePicking.value !== null, set: (v) => { if (!v) filePicking.value = null } })
function pickedFile(m: MediaItem) {
  addMedia(m)
  const b = blocks.value.find(x => x.key === filePicking.value)
  if (b?.data.kind === 'file') b.data.mediaId = m.id
}

// Saving.
const saving = ref(false)
async function save() {
  const out: { id?: number, data: Record<string, unknown> }[] = []
  for (const [i, b] of blocks.value.entries()) {
    const r = blockOut(b.data)
    if ('error' in r) {
      fail({ data: { statusMessage: `Step ${i + 1}: ${r.error}.` } })
      document.getElementById(`block-${b.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    out.push({ id: b.id, data: r.data })
  }
  if (!form.value.title.uz.trim()) return fail({ data: { statusMessage: 'The lesson needs an Uzbek title.' } })
  saving.value = true
  try {
    const f = form.value
    await $fetch(`/api/admin/lessons/${id.value}`, {
      method: 'PUT',
      body: { section: f.section.trim() || null, title: locOut(f.title), summary: locOpt(f.summary), questionIds: f.questionIds, premium: f.premium, assessment: f.assessment, status: f.status, blocks: out }
    })
    await refresh()
    fill()
    ok('Lesson saved')
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}

const deleteOpen = ref(false)
async function remove() {
  try {
    await $fetch(`/api/admin/lessons/${id.value}`, { method: 'DELETE' })
    snapshot.value = state()
    ok('Lesson deleted')
    await navigateTo(`/admin/lessons/${data.value?.course.id}`)
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <PlayerShell
    :title="form.title.uz || 'Lesson'"
    :crumbs="crumbs"
    :progress="{ value: ready, max: blocks.length || 1, label: `${ready} of ${blocks.length} steps ready` }"
    home="/admin"
    :game="false"
    back-label="Back to course"
    width="4xl"
    @back="back"
  >
    <template #actions>
      <UBadge
        v-if="dirty"
        label="Unsaved"
        color="warning"
        variant="subtle"
        class="max-md:hidden"
      />
      <UButton
        label="Preview"
        icon="i-lucide-eye"
        color="neutral"
        variant="outline"
        :to="`/app/lesson/${id}`"
        target="_blank"
        class="max-md:hidden"
      />
      <UButton
        label="Save"
        icon="i-lucide-check"
        :loading="saving"
        data-testid="lesson-save"
        @click="save"
      />
    </template>

    <template #chips>
      <span class="flex h-9 items-center gap-1.5 rounded-xl bg-elevated px-3 text-sm font-bold text-highlighted max-sm:hidden">
        <UIcon
          name="i-lucide-list-ordered"
          class="size-4 text-muted"
        />
        {{ blocks.length }} <span class="font-medium text-muted">steps</span>
      </span>
      <UTabs
        v-model="lang"
        :items="LANGS.map(l => ({ label: l.key.toUpperCase(), value: l.key }))"
        size="xs"
        :content="false"
        aria-label="Language being edited"
      />
    </template>

    <div class="space-y-4 pb-16">
      <!-- The heading card, as the player's "N-dars". -->
      <section class="space-y-4 rounded-2xl border border-default bg-default p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-2">
          <p class="text-xs font-semibold tracking-wide text-muted uppercase">
            Lesson · {{ LANGS.find(l => l.key === lang)?.label }}
          </p>
          <UBadge
            :label="form.status === 'published' ? 'Published' : 'Draft'"
            :color="form.status === 'published' ? 'success' : 'neutral'"
            variant="subtle"
            size="sm"
          />
          <UBadge
            v-if="form.assessment"
            label="Assessment"
            color="primary"
            variant="subtle"
            size="sm"
            icon="i-lucide-flag"
          />
          <UBadge
            v-if="form.premium"
            label="Premium"
            color="secondary"
            variant="subtle"
            size="sm"
            icon="i-lucide-crown"
          />
        </div>
        <UFormField
          label="Title"
          :required="lang === 'uz'"
        >
          <UInput
            v-model="form.title[lang]"
            :placeholder="lang === 'uz' ? 'Murakkab shakllarning perimetri va yuzi' : form.title.uz"
            size="xl"
            class="w-full"
            :ui="{ base: 'text-xl font-semibold' }"
            data-testid="lesson-form-title"
          />
        </UFormField>
        <UFormField
          label="Summary"
          hint="optional"
        >
          <AdminTextField
            v-model="form.summary[lang]"
            :placeholder="lang === 'uz' ? 'What the student learns in this lesson' : form.summary.uz"
            testid="lesson-summary"
          />
        </UFormField>
      </section>

      <!-- Settings -->
      <section class="grid gap-4 rounded-2xl border border-default bg-default p-4 sm:grid-cols-2 sm:p-6">
        <UFormField
          label="Chapter"
          hint="optional"
          description="Topics with the same chapter share a card on the course page."
          class="sm:col-span-2"
        >
          <UInput
            v-model="form.section"
            placeholder="Kasrlar"
            class="w-full"
            data-testid="lesson-section"
          />
        </UFormField>
        <UFormField label="Status">
          <USelect
            v-model="form.status"
            :items="[{ label: 'Draft', value: 'draft' }, { label: 'Published', value: 'published' }]"
            class="w-full"
            data-testid="lesson-status"
          />
        </UFormField>
        <UFormField
          label="Access"
          class="flex flex-col"
        >
          <div class="flex h-full min-h-9 items-center">
            <USwitch
              v-model="form.premium"
              label="Premium only"
            />
          </div>
        </UFormField>
        <UFormField
          label="Kind"
          help="An assessment (O‘zlashtirishni baholash) checks the chapter; students see a flag in place of its number. Put it last in its chapter."
          class="sm:col-span-2"
        >
          <USwitch
            v-model="form.assessment"
            label="Assessment"
            data-testid="lesson-assessment"
          />
        </UFormField>
      </section>

      <!-- The topic's problems: what "Mashg‘ulotni boshlash" opens on the topic page, one at a time. -->
      <section
        class="space-y-4 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-6"
        data-testid="lesson-problems"
      >
        <header class="flex items-center gap-3">
          <span class="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-inverted">
            <UIcon
              name="i-lucide-pencil-line"
              class="size-5"
            />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold tracking-wide text-muted uppercase">
              Problems · {{ form.questionIds.length }}
            </p>
            <h3 class="text-lg font-semibold text-highlighted">
              The topic's problems
            </h3>
          </div>
        </header>
        <p class="text-sm text-toned">
          Students open these from the topic page with “Mashg‘ulotni boshlash”. Each problem’s “Videoni ko‘rish” plays the marker that names it in this lesson’s video, else this lesson’s first video.
        </p>
        <AdminQuestionList
          v-model="form.questionIds"
          :questions="questions"
          @found="addQuestions"
        />
      </section>

      <div class="flex items-center gap-3 px-1 pt-2">
        <p class="text-sm font-bold tracking-wide text-muted uppercase">
          Video lesson
        </p>
        <span class="h-px flex-1 bg-accented" />
      </div>

      <!-- Steps: one card each, headed as in the player. -->
      <section
        v-for="(b, i) in blocks"
        :id="`block-${b.key}`"
        :key="b.key"
        class="scroll-mt-28 space-y-4 rounded-2xl border border-default bg-default p-4 sm:p-6"
        :data-testid="`edit-block-${i}`"
      >
        <header class="flex items-center gap-3">
          <span
            class="grid size-10 shrink-0 place-items-center rounded-full"
            :class="issue(b) ? 'bg-warning/15 text-warning' : 'bg-elevated text-toned'"
          >
            <UIcon
              :name="KIND[b.data.kind].icon"
              class="size-5"
            />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold tracking-wide text-muted uppercase">
              Step {{ i + 1 }} · {{ KIND[b.data.kind].step }}
            </p>
            <h3
              class="truncate text-lg font-semibold"
              :class="blockTitle(b).named || b.data.kind === 'text' ? 'text-highlighted' : 'text-dimmed'"
            >
              {{ blockTitle(b).text }}
            </h3>
          </div>
          <div class="flex shrink-0 items-center">
            <UButton
              icon="i-lucide-chevron-up"
              size="sm"
              color="neutral"
              variant="ghost"
              :disabled="i === 0"
              aria-label="Move up"
              @click="moveBlock(i, -1)"
            />
            <UButton
              icon="i-lucide-chevron-down"
              size="sm"
              color="neutral"
              variant="ghost"
              :disabled="i === blocks.length - 1"
              aria-label="Move down"
              @click="moveBlock(i, 1)"
            />
            <UPopover
              :open="removing === b.key"
              @update:open="v => removing = v ? b.key : null"
            >
              <UButton
                icon="i-lucide-trash-2"
                size="sm"
                color="neutral"
                variant="ghost"
                aria-label="Remove step"
              />
              <template #content>
                <div class="flex items-center gap-2 p-2 text-sm">
                  Remove this step?
                  <UButton
                    label="Remove"
                    size="xs"
                    color="error"
                    @click="removeBlock(i)"
                  />
                </div>
              </template>
            </UPopover>
          </div>
        </header>

        <p
          v-if="issue(b)"
          class="flex items-center gap-2 rounded-lg bg-warning/10 px-3 py-2 text-sm text-warning-700 dark:text-warning-300"
        >
          <UIcon
            name="i-lucide-circle-alert"
            class="size-4 shrink-0"
          />
          {{ issue(b) }}.
        </p>

        <AdminVideoBlock
          v-if="b.data.kind === 'video'"
          v-model="b.data"
          :lang="lang"
          :media="media"
          :questions="questions"
          @media="addMedia"
          @lookup="lookup"
        />

        <AdminTextField
          v-else-if="b.data.kind === 'text'"
          v-model="b.data.body[lang]"
          multiline
          :rows="5"
          :placeholder="lang === 'uz' ? 'A rule or a worked example. Add formulas and pictures with the buttons above.' : b.data.body.uz"
          :testid="`text-${i}`"
        />

        <template v-else-if="b.data.kind === 'file'">
          <div class="flex flex-wrap items-center gap-4 rounded-xl bg-elevated/60 p-3">
            <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-error/10 text-error">
              <UIcon
                name="i-lucide-file-text"
                class="size-6"
              />
            </span>
            <div class="min-w-0 flex-1">
              <template v-if="b.data.mediaId && media[b.data.mediaId]">
                <p class="truncate font-semibold text-highlighted">
                  {{ media[b.data.mediaId]?.name }}
                </p>
                <p class="text-xs text-muted">
                  {{ formatBytes(media[b.data.mediaId]?.size ?? 0) }}
                </p>
              </template>
              <p
                v-else
                class="text-sm text-muted"
              >
                No file yet
              </p>
            </div>
            <UButton
              :label="b.data.mediaId ? 'Replace' : 'Upload or choose'"
              icon="i-lucide-file-up"
              color="neutral"
              variant="outline"
              data-testid="file-pick"
              @click="filePicking = b.key"
            />
          </div>
          <UFormField label="Title shown to students">
            <UInput
              v-model="b.data.title[lang]"
              :placeholder="lang === 'uz' ? 'Uyga vazifa (PDF)' : b.data.title.uz"
              class="w-full"
            />
          </UFormField>
        </template>
      </section>

      <!-- Add a step: the closing card, as the player's "Darsni tugatish". -->
      <section class="rounded-2xl border border-dashed border-accented bg-default p-4 text-center sm:p-6">
        <p class="font-semibold text-highlighted">
          {{ blocks.length ? 'Add the next step' : 'Add the first step' }}
        </p>
        <p class="mt-1 text-sm text-muted">
          Students watch and read the steps in this order.
        </p>
        <div class="mt-4 grid grid-cols-3 gap-3">
          <UButton
            v-for="(k, kind) in KIND"
            :key="kind"
            color="neutral"
            variant="outline"
            :title="k.hint"
            class="flex-col gap-1.5 py-4"
            :data-testid="`add-${kind}`"
            @click="addBlock(kind)"
          >
            <span
              class="grid size-10 place-items-center rounded-full bg-elevated text-toned"
            >
              <UIcon
                :name="k.icon"
                class="size-5"
              />
            </span>
            {{ k.label }}
          </UButton>
        </div>
      </section>

      <div class="flex items-center justify-between gap-3 pt-2">
        <UButton
          :label="data?.course.title"
          icon="i-lucide-arrow-left"
          :to="`/admin/lessons/${data?.course.id}`"
          color="neutral"
          variant="link"
          class="-ms-2"
        />
        <UButton
          label="Delete lesson"
          icon="i-lucide-trash-2"
          size="sm"
          color="error"
          variant="ghost"
          @click="deleteOpen = true"
        />
      </div>
    </div>

    <AdminMediaPicker
      v-model:open="filePickerOpen"
      kind="file"
      @pick="pickedFile"
    />
    <UModal
      v-model:open="deleteOpen"
      title="Delete this lesson?"
      description="Its blocks and the students' progress in it go too. Uploaded videos and files stay in Media."
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            @click="deleteOpen = false"
          />
          <UButton
            label="Delete"
            color="error"
            @click="remove"
          />
        </div>
      </template>
    </UModal>
  </PlayerShell>
</template>
