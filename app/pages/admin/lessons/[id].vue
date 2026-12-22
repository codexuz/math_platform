<script setup lang="ts">
/**
 * A course: its settings, and its path: the units in order, each with its levels. A level is a game
 * (edited at /admin/level/:id) or a topic with exercises, videos and a timed test (/admin/lesson/:id).
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { ok, fail } = useAdminToast()

const LANGS: { key: Lang3, label: string }[] = [{ key: 'uz', label: 'O‘zbekcha' }, { key: 'ru', label: 'Русский' }, { key: 'en', label: 'English' }]
interface UnitRow { id: number, title: Localized, emoji: string, grade: number }
interface LessonRow { id: number, unitId: number, kind: 'topic' | 'game', game: GameSpec | null, title: Localized, status: 'draft' | 'published', premium: boolean, position: number, durationSec: number, videos: number, texts: number, files: number, problems: number, tests: number, testMinutes: number }
interface CourseRow { id: number, slug: string, subject: CourseSubject, title: Localized, description: Localized | null, coverUrl: string | null, exams: PrepExam[], premium: boolean, status: 'draft' | 'published', position: number }
const { data, error, refresh } = await useFetch<{ course: CourseRow, units: UnitRow[], lessons: LessonRow[] }>(() => `/api/admin/courses/${id.value}`)
if (error.value) throw createError({ statusCode: 404, statusMessage: 'No such course' })
useSeoMeta({ title: () => `${data.value?.course.title.uz ?? 'Course'} · Admin`, robots: 'noindex' })

const form = ref({ slug: '', subject: 'maths' as CourseSubject, title: loc3(null), description: loc3(null), coverUrl: '', exams: [] as PrepExam[], premium: false, status: 'draft' as 'draft' | 'published', position: 0 })
function fill() {
  const c = data.value?.course
  if (!c) return
  form.value = { slug: c.slug, subject: c.subject, title: loc3(c.title), description: loc3(c.description), coverUrl: c.coverUrl ?? '', exams: [...c.exams], premium: c.premium, status: c.status, position: c.position }
}
fill()
const lang = ref<Lang3>('uz')
const examItems = PREP_EXAMS.map(e => ({ label: examByKey(e)?.short ?? e, value: e }))
const coverOpen = ref(false)

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    const f = form.value
    await $fetch(`/api/admin/courses/${id.value}`, {
      method: 'PUT',
      body: { slug: f.slug, subject: f.subject, title: locOut(f.title), description: locOpt(f.description), coverUrl: f.coverUrl || null, exams: f.exams, premium: f.premium, status: f.status, position: f.position }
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

// The path: units and their levels, as rows that can move.
const units = computed(() => (data.value?.units ?? []).map(u => ({ ...u, levels: (data.value?.lessons ?? []).filter(l => l.unitId === u.id) })))
async function saveOrder(next: { id: number, levels: LessonRow[] }[]) {
  if (!data.value) return
  const old = data.value
  data.value = { ...old, units: next.map(u => old.units.find(x => x.id === u.id)!), lessons: next.flatMap(u => u.levels.map(l => ({ ...l, unitId: u.id }))) }
  try {
    await $fetch(`/api/admin/courses/${id.value}/order`, { method: 'PUT', body: { units: next.map(u => ({ id: u.id, levels: u.levels.map(l => l.id) })) } })
  } catch (e) {
    fail(e)
    refresh()
  }
}
function moveUnit(i: number, d: number) {
  const list = [...units.value]
  const j = i + d
  if (!list[j]) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  saveOrder(list)
}
/** One place up or down; past the end of its unit a level goes into the next one. */
function moveLevel(ui: number, i: number, d: number) {
  const list = units.value.map(u => ({ id: u.id, levels: [...u.levels] }))
  const from = list[ui]!
  const inside = from.levels[i + d]
  const to = inside ? from : list[ui + d]
  if (!to) return
  const [level] = from.levels.splice(i, 1)
  to.levels.splice(inside ? i + d : d < 0 ? to.levels.length : 0, 0, level!)
  saveOrder(list)
}

// A unit: added or edited in the same window.
const unitOpen = ref(false)
const unitForm = ref({ id: 0, title: loc3(null), emoji: '⭐', grade: 1 })
const unitSaving = ref(false)
function editUnit(u?: UnitRow) {
  unitForm.value = u ? { id: u.id, title: loc3(u.title), emoji: u.emoji, grade: u.grade } : { id: 0, title: loc3(null), emoji: '⭐', grade: units.value.at(-1)?.grade ?? 1 }
  unitOpen.value = true
}
async function saveUnit() {
  unitSaving.value = true
  const f = unitForm.value
  try {
    await $fetch(f.id ? `/api/admin/units/${f.id}` : `/api/admin/courses/${id.value}/units`, { method: f.id ? 'PUT' : 'POST', body: { title: locOut(f.title), emoji: f.emoji.trim(), grade: Number(f.grade) } })
    unitOpen.value = false
    ok(f.id ? 'Unit saved' : 'Unit added')
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    unitSaving.value = false
  }
}
async function removeUnit(u: UnitRow) {
  try {
    await $fetch(`/api/admin/units/${u.id}`, { method: 'DELETE' })
    ok('Unit deleted')
    await refresh()
  } catch (e) {
    fail(e)
  }
}

// A new level.
const addOpen = ref(false)
const newLevel = ref({ title: '', unitId: 0, kind: 'game' as 'game' | 'topic' })
const adding = ref(false)
const levelPath = (l: { id: number, kind: 'topic' | 'game' }) => `/admin/${l.kind === 'game' ? 'level' : 'lesson'}/${l.id}`
const KINDS = [
  { value: 'game' as const, label: 'Game', description: 'You choose what it practises; the app makes the rounds.' },
  { value: 'topic' as const, label: 'Topic', description: 'Your exercises, videos and a timed test.' }
]
function openAdd(unitId: number) {
  newLevel.value = { title: '', unitId, kind: data.value?.course.subject === 'exam' ? 'topic' : 'game' }
  addOpen.value = true
}
async function addLevel() {
  adding.value = true
  const body = { ...newLevel.value, title: newLevel.value.title.trim() }
  try {
    const { id: levelId } = await $fetch<{ id: number }>(`/api/admin/courses/${id.value}/lessons`, { method: 'POST', body })
    addOpen.value = false
    await navigateTo(levelPath({ id: levelId, kind: body.kind }))
  } catch (e) {
    fail(e)
  } finally {
    adding.value = false
  }
}
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const ready = (l: LessonRow) => l.videos + l.texts + l.files + l.problems + l.tests > 0
</script>

<template>
  <UDashboardPanel id="admin-course">
    <template #header>
      <AdminNavbar :title="data?.course.title.uz ?? 'Course'">
        <template #right>
          <!-- The website shows topics; games are played in the app. -->
          <UButton
            v-if="data?.lessons.some(l => l.kind === 'topic')"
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
        <!-- The path -->
        <section class="space-y-3">
          <div class="flex items-center gap-2">
            <h2 class="font-semibold text-highlighted">
              Units
            </h2>
            <span class="text-sm text-muted">{{ units.length }}</span>
            <UButton
              label="Add unit"
              icon="i-lucide-plus"
              size="sm"
              class="ms-auto"
              data-testid="add-unit"
              @click="editUnit()"
            />
          </div>
          <div
            v-for="(u, ui) in units"
            :key="u.id"
            class="overflow-hidden rounded-xl border border-default bg-default"
            :data-testid="`admin-unit-${u.id}`"
          >
            <header class="flex items-center gap-3 bg-elevated/60 py-2 ps-2 pe-3">
              <div class="flex flex-col">
                <UButton
                  icon="i-lucide-chevron-up"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  :disabled="ui === 0"
                  aria-label="Move unit up"
                  @click="moveUnit(ui, -1)"
                />
                <UButton
                  icon="i-lucide-chevron-down"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  :disabled="ui === units.length - 1"
                  aria-label="Move unit down"
                  @click="moveUnit(ui, 1)"
                />
              </div>
              <span
                class="text-2xl leading-none"
                aria-hidden="true"
              >{{ u.emoji }}</span>
              <div class="min-w-0 flex-1">
                <h3 class="truncate font-semibold text-highlighted">
                  {{ u.title.uz }}
                </h3>
                <p class="text-xs text-muted">
                  Grade {{ u.grade }}, {{ plural(u.levels.length, 'level') }}
                </p>
              </div>
              <UButton
                icon="i-lucide-pencil"
                size="sm"
                color="neutral"
                variant="ghost"
                aria-label="Edit unit"
                :data-testid="`edit-unit-${u.id}`"
                @click="editUnit(u)"
              />
              <UButton
                v-if="!u.levels.length"
                icon="i-lucide-trash-2"
                size="sm"
                color="error"
                variant="ghost"
                aria-label="Delete unit"
                :data-testid="`delete-unit-${u.id}`"
                @click="removeUnit(u)"
              />
              <UButton
                label="Add level"
                icon="i-lucide-plus"
                size="sm"
                color="neutral"
                variant="outline"
                :data-testid="`add-level-${u.id}`"
                @click="openAdd(u.id)"
              />
            </header>
            <ol
              v-if="u.levels.length"
              class="divide-y divide-default border-t border-default"
            >
              <li
                v-for="(l, i) in u.levels"
                :key="l.id"
                class="flex items-center gap-3 py-2 ps-2 pe-4"
                :data-testid="`admin-lesson-${l.id}`"
              >
                <div class="flex flex-col">
                  <UButton
                    icon="i-lucide-chevron-up"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    :disabled="ui === 0 && i === 0"
                    aria-label="Move up"
                    @click="moveLevel(ui, i, -1)"
                  />
                  <UButton
                    icon="i-lucide-chevron-down"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    :disabled="ui === units.length - 1 && i === u.levels.length - 1"
                    aria-label="Move down"
                    @click="moveLevel(ui, i, 1)"
                  />
                </div>
                <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <UIcon
                    :name="LEVEL_ICONS[levelIcon(l.kind, l.game)]"
                    class="size-5"
                  />
                </span>
                <NuxtLink
                  :to="levelPath(l)"
                  class="min-w-0 flex-1"
                >
                  <span class="flex items-center gap-2">
                    <span class="truncate font-medium text-highlighted hover:text-primary">{{ l.title.uz }}</span>
                    <UBadge
                      v-if="l.premium"
                      icon="i-lucide-lock"
                      color="warning"
                      variant="subtle"
                      size="sm"
                      aria-label="Premium"
                    />
                  </span>
                  <span
                    v-if="l.kind === 'game'"
                    class="block truncate text-xs text-muted"
                  >{{ gameLine(l.game) }}</span>
                  <span
                    v-else
                    class="flex flex-wrap gap-x-3 text-xs text-muted"
                  >
                    <span :class="l.problems ? 'font-medium text-highlighted' : ''">{{ plural(l.problems, 'exercise') }}</span>
                    <span :class="l.videos ? 'font-medium text-highlighted' : ''">{{ plural(l.videos, 'video') }}<template v-if="l.durationSec">, {{ formatDuration(l.durationSec) }}</template></span>
                    <span :class="l.tests ? 'font-medium text-highlighted' : ''">{{ l.tests ? `test: ${plural(l.tests, 'question')}, ${l.testMinutes} min` : 'no test' }}</span>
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
            </ol>
          </div>
          <UEmpty
            v-if="!units.length"
            icon="i-lucide-route"
            title="No units yet"
            description="A unit is a part of the path, such as ‘Fractions’ or ‘Animals’. Add one, then its levels."
            :actions="[{ label: 'Add unit', icon: 'i-lucide-plus', onClick: () => editUnit() }]"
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
            label="Subject"
            description="It decides which games a level can use."
          >
            <USelect
              v-model="form.subject"
              :items="SUBJECT_ITEMS"
              class="w-full"
              :disabled="data?.lessons.some(l => l.kind === 'game' && l.game?.type !== 'mix')"
              data-testid="course-form-subject"
            />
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
            v-if="form.subject === 'exam'"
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
            description="Every level shows a lock; learners cannot open them."
          />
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
        v-model:open="unitOpen"
        :title="unitForm.id ? 'Edit unit' : 'Add a unit'"
        description="Learners in this grade or above can start it at once; the others reach it along the path."
      >
        <template #body>
          <form
            id="unit-form"
            class="space-y-4"
            @submit.prevent="saveUnit"
          >
            <UFormField
              v-for="l in LANGS"
              :key="l.key"
              :label="`Title (${l.label})`"
              :required="l.key === 'uz'"
            >
              <UInput
                v-model="unitForm.title[l.key]"
                class="w-full"
                :placeholder="l.key === 'uz' ? 'Kasrlar' : unitForm.title.uz"
                :data-testid="`unit-title-${l.key}`"
              />
            </UFormField>
            <div class="grid grid-cols-2 gap-4">
              <UFormField
                label="Picture"
                hint="an emoji"
                required
              >
                <UInput
                  v-model="unitForm.emoji"
                  class="w-full"
                  data-testid="unit-emoji"
                />
              </UFormField>
              <UFormField
                label="Grade"
                required
              >
                <UInputNumber
                  v-model="unitForm.grade"
                  :min="1"
                  :max="11"
                  class="w-full"
                  data-testid="unit-grade"
                />
              </UFormField>
            </div>
          </form>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="unitOpen = false"
            />
            <UButton
              type="submit"
              form="unit-form"
              :label="unitForm.id ? 'Save' : 'Add'"
              :loading="unitSaving"
              :disabled="!unitForm.title.uz.trim() || !unitForm.emoji.trim()"
              data-testid="unit-save"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="addOpen"
        title="Add a level"
        description="It starts as a draft at the end of the unit."
      >
        <template #body>
          <form
            id="add-level"
            class="space-y-4"
            @submit.prevent="addLevel"
          >
            <UFormField
              label="Title (Uzbek)"
              required
            >
              <UInput
                v-model="newLevel.title"
                class="w-full"
                autofocus
                placeholder="Kasrlarni qo‘shish"
                data-testid="lesson-title"
              />
            </UFormField>
            <UFormField label="Kind">
              <URadioGroup
                v-model="newLevel.kind"
                :items="KINDS"
                variant="card"
                data-testid="level-kind"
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
              form="add-level"
              label="Add"
              :loading="adding"
              :disabled="!newLevel.title.trim()"
              data-testid="lesson-add"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="removeOpen"
        title="Delete this course?"
        :description="`Its ${data?.lessons.length ?? 0} levels and the learners' progress in them go too. Uploaded videos stay in Media.`"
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
