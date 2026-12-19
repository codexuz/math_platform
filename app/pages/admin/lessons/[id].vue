<script setup lang="ts">
/**
 * A course: its settings (titles, cover, schools, premium, status, diagnostic test) and its lessons
 * in order. Each lesson is one topic (mavzu) with its problems and video lesson; lessons that share
 * a chapter are shown under it, as students see them in one card.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { ok, fail } = useAdminToast()

type Lang = 'uz' | 'ru' | 'en'
const LANGS: { key: Lang, label: string }[] = [{ key: 'uz', label: 'O‘zbekcha' }, { key: 'ru', label: 'Русский' }, { key: 'en', label: 'English' }]
interface Loc3 { uz: string, ru: string, en: string }
const loc3 = (v: unknown): Loc3 => {
  const o = (v ?? {}) as Partial<Loc3>
  return { uz: o.uz ?? '', ru: o.ru ?? '', en: o.en ?? '' }
}
interface LessonRow { id: number, section: string | null, title: Localized, status: 'draft' | 'published', premium: boolean, assessment: boolean, position: number, durationSec: number, videos: number, texts: number, files: number, problems: number }
interface CourseRow { id: number, slug: string, title: Localized, description: Localized | null, coverUrl: string | null, exams: PrepExam[], premium: boolean, status: 'draft' | 'published', position: number, diagnosticTestId: number | null }
const { data, error, refresh } = await useFetch<{ course: CourseRow, lessons: LessonRow[] }>(() => `/api/admin/courses/${id.value}`)
if (error.value) throw createError({ statusCode: 404, statusMessage: 'No such course' })
useSeoMeta({ title: () => `${data.value?.course.title.uz ?? 'Course'} · Admin`, robots: 'noindex' })
const { data: tests } = await useFetch<{ id: number, exam: string, title: string, kind: string, status: string, questions: number }[]>('/api/admin/tests', { default: () => [] })
const testItems = computed(() => [
  { label: 'None', value: null as number | null },
  ...(tests.value ?? []).map(x => ({ label: x.title, description: `${examByKey(x.exam)?.short ?? x.exam} · ${x.questions} questions${x.status === 'published' ? '' : ' · draft'}`, value: x.id as number | null }))
])

const form = ref({ slug: '', title: loc3(null), description: loc3(null), coverUrl: '', exams: [] as PrepExam[], premium: false, status: 'draft' as 'draft' | 'published', position: 0, diagnosticTestId: null as number | null })
function fill() {
  const c = data.value?.course
  if (!c) return
  form.value = { slug: c.slug, title: loc3(c.title), description: loc3(c.description), coverUrl: c.coverUrl ?? '', exams: [...c.exams], premium: c.premium, status: c.status, position: c.position, diagnosticTestId: c.diagnosticTestId }
}
fill()
const lang = ref<Lang>('uz')
const examItems = PREP_EXAMS.map(e => ({ label: examByKey(e)?.short ?? e, value: e }))
const coverOpen = ref(false)

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    const f = form.value
    const opt = (l: Loc3) => ({ uz: l.uz.trim(), ru: l.ru.trim() || undefined, en: l.en.trim() || undefined })
    await $fetch(`/api/admin/courses/${id.value}`, {
      method: 'PUT',
      body: { slug: f.slug, title: opt(f.title), description: f.description.uz.trim() ? opt(f.description) : null, coverUrl: f.coverUrl || null, exams: f.exams, premium: f.premium, status: f.status, position: f.position, diagnosticTestId: f.diagnosticTestId }
    })
    ok('Course saved')
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}

const removeOpen = ref(false)
async function remove() {
  try {
    await $fetch(`/api/admin/courses/${id.value}`, { method: 'DELETE' })
    ok('Course deleted')
    await navigateTo('/admin/lessons')
  } catch (e) {
    fail(e)
  }
}

// Lessons.
const addOpen = ref(false)
const newLesson = ref({ title: '', section: '' })
const sections = computed(() => [...new Set((data.value?.lessons ?? []).map(l => l.section).filter((s): s is string => !!s))])
const adding = ref(false)
async function addLesson() {
  adding.value = true
  try {
    const { id: lessonId } = await $fetch<{ id: number }>(`/api/admin/courses/${id.value}/lessons`, { method: 'POST', body: { title: newLesson.value.title.trim(), section: newLesson.value.section.trim() || null } })
    addOpen.value = false
    await navigateTo(`/admin/lesson/${lessonId}`)
  } catch (e) {
    fail(e)
  } finally {
    adding.value = false
  }
}
function openAdd() {
  newLesson.value = { title: '', section: data.value?.lessons.at(-1)?.section ?? '' }
  addOpen.value = true
}
async function move(i: number, d: number) {
  if (!data.value) return
  const list = [...data.value.lessons]
  const j = i + d
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  data.value.lessons = list
  try {
    await $fetch(`/api/admin/courses/${id.value}/order`, { method: 'PUT', body: { ids: list.map(l => l.id) } })
  } catch (e) {
    fail(e)
    refresh()
  }
}
const ready = (l: LessonRow) => l.videos + l.texts + l.files + l.problems > 0
/** A chapter heading goes above the first lesson of each run that shares a section. */
const chapterStart = (i: number) => {
  const list = data.value?.lessons ?? []
  return !!list[i]?.section && (i === 0 || list[i - 1]?.section !== list[i]?.section)
}
</script>

<template>
  <UDashboardPanel id="admin-course">
    <template #header>
      <AdminNavbar :title="data?.course.title.uz ?? 'Course'">
        <template #right>
          <UButton
            label="Preview"
            icon="i-lucide-eye"
            color="neutral"
            variant="outline"
            :to="`/app/lessons/${data?.course.slug}`"
            target="_blank"
          />
          <UButton
            label="Save"
            icon="i-lucide-check"
            :loading="saving"
            data-testid="course-save"
            @click="save"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <UButton
        label="All courses"
        icon="i-lucide-arrow-left"
        to="/admin/lessons"
        color="neutral"
        variant="link"
        class="-ms-2 self-start"
      />
      <div class="grid shrink-0 items-start gap-6 xl:grid-cols-[1fr_24rem]">
        <!-- Lessons -->
        <section class="space-y-3">
          <div class="flex items-center gap-2">
            <h2 class="font-semibold text-highlighted">
              Topics
            </h2>
            <span class="text-sm text-muted">{{ data?.lessons.length }}</span>
            <UButton
              label="Add topic"
              icon="i-lucide-plus"
              size="sm"
              class="ms-auto"
              data-testid="add-lesson"
              @click="openAdd"
            />
          </div>
          <ol
            v-if="data?.lessons.length"
            class="divide-y divide-default overflow-hidden rounded-xl border border-default bg-default"
          >
            <template
              v-for="(l, i) in data.lessons"
              :key="l.id"
            >
              <li
                v-if="chapterStart(i)"
                class="flex items-center gap-2 bg-elevated/60 px-4 py-2 text-xs font-bold tracking-wide text-muted uppercase"
              >
                <UIcon
                  name="i-lucide-folder"
                  class="size-4"
                />{{ l.section }}
              </li>
              <li
                class="flex items-center gap-3 py-2 ps-2 pe-4"
                :data-testid="`admin-lesson-${l.id}`"
              >
                <div class="flex flex-col">
                  <UButton
                    icon="i-lucide-chevron-up"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    :disabled="i === 0"
                    aria-label="Move up"
                    @click="move(i, -1)"
                  />
                  <UButton
                    icon="i-lucide-chevron-down"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    :disabled="i === data.lessons.length - 1"
                    aria-label="Move down"
                    @click="move(i, 1)"
                  />
                </div>
                <span class="w-6 text-end text-sm font-semibold tabular text-muted">{{ i + 1 }}</span>
                <NuxtLink
                  :to="`/admin/lesson/${l.id}`"
                  class="min-w-0 flex-1"
                >
                  <span class="flex items-center gap-2">
                    <span class="truncate font-medium text-highlighted hover:text-primary">{{ l.title.uz }}</span>
                    <UIcon
                      v-if="l.assessment"
                      name="i-lucide-flag"
                      class="size-4 shrink-0 text-primary"
                      aria-label="Assessment"
                    />
                    <UBadge
                      v-if="l.premium"
                      icon="i-lucide-lock"
                      color="warning"
                      variant="subtle"
                      size="sm"
                      aria-label="Premium"
                    />
                  </span>
                  <span class="flex flex-wrap gap-x-3 text-xs text-muted">
                    <span
                      v-if="l.problems"
                      class="font-medium text-primary"
                    >{{ l.problems }} problems</span>
                    <span v-if="l.videos">{{ l.videos }} video · {{ formatDuration(l.durationSec) }}</span>
                    <span v-if="l.files">{{ l.files }} file</span>
                    <span v-if="l.texts">{{ l.texts }} text</span>
                    <span
                      v-if="!ready(l)"
                      class="text-warning"
                    >empty</span>
                  </span>
                </NuxtLink>
                <UBadge
                  :label="l.status === 'published' ? 'Published' : 'Draft'"
                  :color="l.status === 'published' ? 'success' : 'neutral'"
                  variant="subtle"
                  size="sm"
                />
              </li>
            </template>
          </ol>
          <UEmpty
            v-else
            icon="i-lucide-list-video"
            title="No topics yet"
            description="Add one for each topic of the book: its problems and a video lesson."
          />
        </section>

        <!-- Course settings -->
        <section class="space-y-4 rounded-xl border border-default bg-default p-4">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-semibold text-highlighted">
              Course
            </h2>
            <UTabs
              v-model="lang"
              :items="LANGS.map(l => ({ label: l.key.toUpperCase(), value: l.key }))"
              size="xs"
              :content="false"
            />
          </div>
          <UFormField
            :label="`Title (${LANGS.find(l => l.key === lang)?.label})`"
            :required="lang === 'uz'"
          >
            <UInput
              v-model="form.title[lang]"
              :placeholder="lang === 'uz' ? '' : form.title.uz"
              class="w-full"
              data-testid="course-form-title"
            />
          </UFormField>
          <UFormField label="Description">
            <UTextarea
              v-model="form.description[lang]"
              :placeholder="lang === 'uz' ? 'What the book teaches, for whom' : form.description.uz"
              :rows="3"
              autoresize
              class="w-full"
            />
          </UFormField>
          <UFormField label="Cover">
            <div class="flex items-center gap-3">
              <span class="grid aspect-video w-32 shrink-0 place-items-center overflow-hidden rounded-lg bg-elevated text-muted">
                <img
                  v-if="form.coverUrl"
                  :src="form.coverUrl"
                  alt=""
                  class="size-full object-cover"
                >
                <UIcon
                  v-else
                  name="i-lucide-image"
                  class="size-6"
                />
              </span>
              <div class="flex flex-col gap-1">
                <UButton
                  :label="form.coverUrl ? 'Change' : 'Choose'"
                  size="sm"
                  color="neutral"
                  variant="outline"
                  @click="coverOpen = true"
                />
                <UButton
                  v-if="form.coverUrl"
                  label="Remove"
                  size="sm"
                  color="neutral"
                  variant="ghost"
                  @click="form.coverUrl = ''"
                />
              </div>
            </div>
          </UFormField>
          <UFormField
            label="Address"
            required
          >
            <UInput
              v-model="form.slug"
              class="w-full"
              :ui="{ base: 'ps-26' }"
            >
              <template #leading>
                <span class="text-xs text-muted">/app/lessons/</span>
              </template>
            </UInput>
          </UFormField>
          <UFormField
            label="Schools"
            description="Students preparing for these see the course."
          >
            <UCheckboxGroup
              v-model="form.exams"
              :items="examItems"
            />
          </UFormField>
          <USwitch
            v-model="form.premium"
            label="Premium"
            description="Every lesson shows a lock; students cannot open them."
          />
          <UFormField
            label="Diagnostika"
            description="The mock test on the course page's third tab."
          >
            <USelectMenu
              v-model="form.diagnosticTestId"
              :items="testItems"
              value-key="value"
              class="w-full"
              data-testid="course-diagnostic"
            />
          </UFormField>
          <UFormField label="Status">
            <USelect
              v-model="form.status"
              :items="[{ label: 'Draft: only admins see it', value: 'draft' }, { label: 'Published', value: 'published' }]"
              class="w-full"
              data-testid="course-status"
            />
          </UFormField>
          <div class="flex justify-between border-t border-default pt-3">
            <UButton
              label="Delete course"
              icon="i-lucide-trash-2"
              color="error"
              variant="ghost"
              size="sm"
              @click="removeOpen = true"
            />
            <UButton
              label="Save"
              :loading="saving"
              size="sm"
              @click="save"
            />
          </div>
        </section>
      </div>

      <AdminMediaPicker
        v-model:open="coverOpen"
        kind="image"
        @pick="m => form.coverUrl = m.url"
      />

      <UModal
        v-model:open="addOpen"
        title="Add a topic"
        description="A lesson with its problems and video lesson. It starts as a draft at the end of the course."
      >
        <template #body>
          <form
            id="add-lesson"
            class="space-y-4"
            @submit.prevent="addLesson"
          >
            <UFormField
              label="Title (Uzbek)"
              required
            >
              <UInput
                v-model="newLesson.title"
                class="w-full"
                autofocus
                placeholder="Kasrlarni qo‘shish"
                data-testid="lesson-title"
              />
            </UFormField>
            <UFormField
              label="Chapter"
              hint="optional"
              description="Topics with the same chapter share a card on the course page, e.g. ‘Kasrlar’."
            >
              <UInputMenu
                v-model="newLesson.section"
                :items="sections"
                create-item
                class="w-full"
                @create="(s: string) => newLesson.section = s"
              />
            </UFormField>
          </form>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="addOpen = false"
            />
            <UButton
              type="submit"
              form="add-lesson"
              label="Add"
              :loading="adding"
              :disabled="!newLesson.title.trim()"
              data-testid="lesson-add"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="removeOpen"
        title="Delete this course?"
        :description="`Its ${data?.lessons.length ?? 0} topics and the students' progress in them go too. Uploaded videos stay in Media.`"
      >
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="removeOpen = false"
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
