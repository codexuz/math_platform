<script setup lang="ts">
/**
 * The lesson editor: title, section, summary, topic, premium and status, then the blocks in order:
 * videos (upload or link, with problem markers), texts, files and exercises from the bank.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { ok, fail } = useAdminToast()

interface Loaded {
  lesson: { id: number, courseId: number, section: string | null, title: Localized, summary: Localized | null, topicId: number | null, premium: boolean, status: 'draft' | 'published', durationSec: number }
  course: { id: number, slug: string, title: string }
  blocks: { id: number, data: BlockData }[]
  media: Record<number, MediaItem>
  questions: Record<number, QuestionBrief>
}
const { data, error, refresh } = await useFetch<Loaded>(() => `/api/admin/lessons/${id.value}`)
if (error.value) throw createError({ statusCode: 404, statusMessage: 'No such lesson' })
useSeoMeta({ title: () => `${data.value?.lesson.title.uz ?? 'Lesson'} · Admin`, robots: 'noindex' })
const { data: topics } = await useFetch<{ id: number, parentId: number | null, name: Localized }[]>('/api/admin/topics', { default: () => [] })

const LANGS: { key: Lang3, label: string }[] = [{ key: 'uz', label: 'O‘zbekcha' }, { key: 'ru', label: 'Русский' }, { key: 'en', label: 'English' }]
const lang = ref<Lang3>('uz')
const form = ref({ title: loc3(null), section: '', summary: loc3(null), topicId: null as number | null, premium: false, status: 'draft' as 'draft' | 'published' })
const blocks = ref<BlockItem[]>([])
const media = ref<Record<number, MediaItem>>({})
const questions = ref<Record<number, QuestionBrief>>({})
const snapshot = ref('')
const state = () => JSON.stringify([form.value, blocks.value.map(b => [b.id, b.data])])
function fill() {
  const d = data.value
  if (!d) return
  form.value = { title: loc3(d.lesson.title), section: d.lesson.section ?? '', summary: loc3(d.lesson.summary), topicId: d.lesson.topicId, premium: d.lesson.premium, status: d.lesson.status }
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

const topicItems = computed(() => {
  const all = topics.value ?? []
  const parent = (pid: number | null) => all.find(t => t.id === pid)?.name.uz
  return [{ label: 'No topic', value: null as number | null }, ...all.filter(t => t.parentId).map(t => ({ label: `${t.name.uz}`, description: parent(t.parentId), value: t.id as number | null }))]
})

// Blocks.
const KIND = {
  video: { label: 'Video', icon: 'i-lucide-play-circle', tone: 'bg-primary/10 text-primary' },
  text: { label: 'Text', icon: 'i-lucide-text', tone: 'bg-info/10 text-info' },
  file: { label: 'File', icon: 'i-lucide-paperclip', tone: 'bg-error/10 text-error' },
  exercise: { label: 'Exercise', icon: 'i-lucide-pencil-line', tone: 'bg-success/10 text-success' }
} as const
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
const showPreview = ref<Record<number, boolean>>({})

// Saving.
const saving = ref(false)
async function save() {
  const out: { id?: number, data: Record<string, unknown> }[] = []
  for (const [i, b] of blocks.value.entries()) {
    const r = blockOut(b.data)
    if ('error' in r) {
      fail({ data: { statusMessage: `Block ${i + 1}: ${r.error}.` } })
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
      body: { section: f.section.trim() || null, title: locOut(f.title), summary: locOpt(f.summary), topicId: f.topicId, premium: f.premium, status: f.status, blocks: out }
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
  <UDashboardPanel id="admin-lesson">
    <template #header>
      <AdminNavbar :title="form.title.uz || 'Lesson'">
        <template #right>
          <span
            v-if="dirty"
            class="text-xs text-warning max-sm:hidden"
          >Unsaved changes</span>
          <UButton
            label="Preview"
            icon="i-lucide-eye"
            color="neutral"
            variant="outline"
            :to="`/app/lesson/${id}`"
            target="_blank"
            class="max-sm:hidden"
          />
          <UButton
            label="Save"
            icon="i-lucide-check"
            :loading="saving"
            data-testid="lesson-save"
            @click="save"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <div class="flex shrink-0 items-center gap-3">
        <UButton
          :label="data?.course.title"
          icon="i-lucide-arrow-left"
          :to="`/admin/lessons/${data?.course.id}`"
          color="neutral"
          variant="link"
          class="-ms-2"
        />
        <UTabs
          v-model="lang"
          :items="LANGS.map(l => ({ label: l.label, value: l.key }))"
          size="xs"
          :content="false"
          class="ms-auto"
        />
      </div>

      <!-- Lesson fields -->
      <section class="grid shrink-0 gap-4 rounded-xl border border-default bg-default p-4 lg:grid-cols-[1fr_18rem]">
        <div class="space-y-4">
          <UFormField
            :label="`Title (${LANGS.find(l => l.key === lang)?.label})`"
            :required="lang === 'uz'"
          >
            <UInput
              v-model="form.title[lang]"
              :placeholder="lang === 'uz' ? '' : form.title.uz"
              size="lg"
              class="w-full"
              data-testid="lesson-form-title"
            />
          </UFormField>
          <UFormField
            label="Summary"
            hint="optional, $…$ for formulas"
          >
            <UTextarea
              v-model="form.summary[lang]"
              :placeholder="lang === 'uz' ? 'What the student learns in this lesson' : form.summary.uz"
              :rows="2"
              autoresize
              class="w-full"
            />
          </UFormField>
        </div>
        <div class="space-y-4">
          <UFormField
            label="Section"
            hint="optional"
          >
            <UInput
              v-model="form.section"
              placeholder="Prezident maktabi"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Topic"
            description="Adds a “practise the topic” button."
          >
            <USelectMenu
              v-model="form.topicId"
              :items="topicItems"
              value-key="value"
              class="w-full"
            />
          </UFormField>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <USwitch
              v-model="form.premium"
              label="Premium"
            />
            <USelect
              v-model="form.status"
              :items="[{ label: 'Draft', value: 'draft' }, { label: 'Published', value: 'published' }]"
              class="w-36"
              data-testid="lesson-status"
            />
          </div>
        </div>
      </section>

      <!-- Blocks -->
      <section
        v-for="(b, i) in blocks"
        :id="`block-${b.key}`"
        :key="b.key"
        class="shrink-0 space-y-3 rounded-xl border border-default bg-default p-4"
        :data-testid="`edit-block-${i}`"
      >
        <header class="flex items-center gap-2">
          <span
            class="grid size-8 place-items-center rounded-lg"
            :class="KIND[b.data.kind].tone"
          >
            <UIcon
              :name="KIND[b.data.kind].icon"
              class="size-4"
            />
          </span>
          <span class="font-semibold text-highlighted">{{ KIND[b.data.kind].label }}</span>
          <span class="text-xs text-muted">{{ i + 1 }} / {{ blocks.length }}</span>
          <div class="ms-auto flex items-center">
            <UButton
              v-if="b.data.kind === 'text'"
              :label="showPreview[b.key] ? 'Edit' : 'Preview'"
              size="xs"
              color="neutral"
              variant="ghost"
              @click="showPreview[b.key] = !showPreview[b.key]"
            />
            <UButton
              icon="i-lucide-chevron-up"
              size="xs"
              color="neutral"
              variant="ghost"
              :disabled="i === 0"
              aria-label="Move up"
              @click="moveBlock(i, -1)"
            />
            <UButton
              icon="i-lucide-chevron-down"
              size="xs"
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
                size="xs"
                color="neutral"
                variant="ghost"
                aria-label="Remove block"
              />
              <template #content>
                <div class="flex items-center gap-2 p-2 text-sm">
                  Remove this block?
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

        <AdminVideoBlock
          v-if="b.data.kind === 'video'"
          v-model="b.data"
          :lang="lang"
          :media="media"
          :questions="questions"
          @media="addMedia"
          @lookup="lookup"
        />

        <template v-else-if="b.data.kind === 'text'">
          <div
            v-if="showPreview[b.key]"
            class="min-h-24 rounded-lg bg-elevated/50 p-4"
          >
            <MathText :text="b.data.body[lang] || b.data.body.uz" />
          </div>
          <AdminTextField
            v-else
            v-model="b.data.body[lang]"
            multiline
            :rows="6"
            :placeholder="lang === 'uz' ? 'Notes, a rule, a worked example… $…$ for formulas, **bold**, paste pictures.' : b.data.body.uz"
            :testid="`text-${i}`"
          />
        </template>

        <div
          v-else-if="b.data.kind === 'file'"
          class="flex flex-wrap items-center gap-3"
        >
          <template v-if="b.data.mediaId && media[b.data.mediaId]">
            <UIcon
              name="i-lucide-file-text"
              class="size-8 text-error"
            />
            <span class="min-w-0 flex-1 text-sm">
              <span class="block truncate font-medium text-highlighted">{{ media[b.data.mediaId]?.name }}</span>
              <span class="text-xs text-muted">{{ formatBytes(media[b.data.mediaId]?.size ?? 0) }}</span>
            </span>
          </template>
          <UButton
            :label="b.data.mediaId ? 'Replace' : 'Upload or choose a file'"
            icon="i-lucide-file-up"
            size="sm"
            color="neutral"
            variant="outline"
            data-testid="file-pick"
            @click="filePicking = b.key"
          />
          <UInput
            v-model="b.data.title[lang]"
            :placeholder="lang === 'uz' ? 'Title shown to students (optional)' : b.data.title.uz"
            size="sm"
            class="w-full"
          />
        </div>

        <template v-else-if="b.data.kind === 'exercise'">
          <UInput
            v-model="b.data.title[lang]"
            :placeholder="lang === 'uz' ? 'Title (optional), e.g. O‘zingiz yeching' : b.data.title.uz"
            size="sm"
            class="w-full"
          />
          <AdminQuestionList
            v-model="b.data.questionIds"
            :questions="questions"
            @found="addQuestions"
          />
        </template>
      </section>

      <!-- Add a block -->
      <div class="flex shrink-0 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-default p-3">
        <span class="me-1 text-sm text-muted">Add</span>
        <UButton
          v-for="(k, kind) in KIND"
          :key="kind"
          :label="k.label"
          :icon="k.icon"
          size="sm"
          color="neutral"
          variant="outline"
          :data-testid="`add-${kind}`"
          @click="addBlock(kind)"
        />
        <UButton
          label="Delete lesson"
          icon="i-lucide-trash-2"
          size="sm"
          color="error"
          variant="ghost"
          class="ms-auto"
          @click="deleteOpen = true"
        />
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
    </template>
  </UDashboardPanel>
</template>
