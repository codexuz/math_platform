<script setup lang="ts">
/**
 * The course builder: the outline on the left (levels, units, lessons, reviews, tests, chests) and
 * what is selected in it on the right. On a phone it is one or the other. Everything saves itself.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const id = Number(useRoute().params.id)
const { data, error } = await useFetch<BuilderData>(`/api/admin/courses/${id}`, { key: `builder-${id}`, deep: true, getCachedData: freshData })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Course not found', fatal: true })
const b = createBuilder(id, data as Ref<BuilderData>)
useSeoMeta({ title: () => `${b.name(b.data.value.course.title)} · Course builder`, robots: 'noindex' })

const LANG_ITEMS = [{ label: 'UZ', value: 'uz' }, { label: 'RU', value: 'ru' }, { label: 'EN', value: 'en' }]
const aiOpen = ref(useRoute().query.ai === '1')
const saveState = computed(() => (b.error.value
  ? { icon: 'i-lucide-circle-alert', text: 'Not saved', tone: 'text-error' }
  : b.pending.value || b.dirty.value
    ? { icon: 'i-lucide-loader-circle', text: 'Saving…', tone: 'text-muted' }
    : { icon: 'i-lucide-check', text: 'Saved', tone: 'text-muted' }))

const live = computed(() => b.data.value.steps.filter(s => s.status === 'published').length)
const course = computed(() => b.data.value.course)
async function setPublished(on: boolean) {
  const c = course.value
  await b.flush()
  const r = await b.act(() => $fetch(`/api/admin/courses/${id}`, { method: 'PUT', body: { subject: c.subject, title: locOut(loc3(c.title)), description: locOpt(loc3(c.description)), coverUrl: c.coverUrl, exams: c.exams, premium: c.premium, status: on ? 'published' : 'draft' } }))
  if (r) c.status = on ? 'published' : 'draft'
}

// What was typed is stored before the page is left.
onBeforeRouteLeave(async () => {
  await b.flush()
  return b.error.value ? window.confirm(`The last change is not saved: ${b.error.value}\nLeave anyway?`) : true
})
const warn = (e: BeforeUnloadEvent) => { if (b.dirty.value || b.pending.value) e.preventDefault() }
onMounted(() => window.addEventListener('beforeunload', warn))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))

const deletion = computed(() => {
  const d = b.deleting.value
  if (!d) return null
  const many = (n: number) => (n ? ` and its ${n} ${n === 1 ? 'step' : 'steps'}` : '')
  const own = 'Learners’ progress in it goes too. Questions stay in the bank, uploads in Media, words in the word list.'
  if (d.type === 'course') return { title: 'Delete this course?', text: `“${b.name(course.value.title)}” with everything in it is deleted for good. ${own}` }
  if (d.type === 'step') return { title: 'Delete this step?', text: `“${b.name(b.data.value.steps.find(s => s.id === d.id)?.title)}” is deleted for good. ${own}` }
  if (d.type === 'unit') return { title: 'Delete this unit?', text: `“${b.name(b.data.value.units.find(u => u.id === d.id)?.title)}”${many(b.stepsOf(d.id).length)} are deleted for good. ${own}`.replace('” are', '” is') }
  const units = b.data.value.units.filter(u => u.levelId === d.id)
  return { title: 'Delete this level?', text: `“${b.name(b.data.value.levels.find(l => l.id === d.id)?.title)}”, its ${units.length} units${many(units.reduce((n, u) => n + b.stepsOf(u.id).length, 0))} are deleted for good. ${own}` }
})
</script>

<template>
  <UDashboardPanel
    id="builder"
    :ui="{ body: 'p-0 sm:p-0 gap-0 overflow-hidden max-lg:pb-0' }"
  >
    <template #header>
      <UDashboardNavbar :ui="{ root: 'gap-2', title: 'min-w-0', left: 'min-w-0 flex-1' }">
        <template #leading>
          <UDashboardSidebarCollapse />
          <UButton
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            to="/admin/courses"
            aria-label="All courses"
          />
        </template>
        <template #title>
          <button
            type="button"
            class="flex min-w-0 items-center gap-2 rounded-lg px-1 text-start focus-visible:outline-2 focus-visible:outline-primary"
            data-testid="course-settings"
            @click="b.go({ type: 'course', id })"
          >
            <span class="truncate">{{ b.name(course.title) }}</span>
            <UIcon
              name="i-lucide-settings"
              class="size-4 shrink-0 text-muted"
            />
          </button>
        </template>
        <template #trailing>
          <span
            class="hidden shrink-0 items-center gap-1 text-sm sm:flex"
            :class="saveState.tone"
            role="status"
            data-testid="save-state"
          ><UIcon
            :name="saveState.icon"
            class="size-4"
            :class="saveState.icon.includes('loader') ? 'animate-spin' : ''"
          />{{ saveState.text }}</span>
        </template>
        <template #right>
          <UButton
            icon="i-lucide-sparkles"
            label="Generate with AI"
            variant="soft"
            :ui="{ label: 'hidden xl:inline' }"
            aria-label="Generate with AI"
            data-testid="ai-course"
            @click="aiOpen = true"
          />
          <UButton
            v-if="course.status === 'published'"
            icon="i-lucide-eye"
            to="/app"
            target="_blank"
            color="neutral"
            variant="ghost"
            aria-label="Open the learner’s view"
            title="Open the learner’s view"
            class="hidden sm:inline-flex"
          />
          <UButton
            v-if="course.status === 'published'"
            label="Unpublish"
            color="neutral"
            variant="outline"
            data-testid="unpublish-course"
            @click="setPublished(false)"
          />
          <UButton
            v-else
            label="Publish course"
            :disabled="!live"
            :title="live ? undefined : 'Publish at least one lesson first'"
            data-testid="publish-course"
            @click="setPublished(true)"
          />
        </template>
      </UDashboardNavbar>
      <div class="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2 border-b border-default px-4 py-1.5 sm:px-6">
        <div class="flex items-center gap-2">
          <span class="text-sm text-muted max-sm:sr-only">Editing texts in</span>
          <UTabs
            v-model="b.lang.value"
            :items="LANG_ITEMS"
            :content="false"
            size="sm"
            data-testid="builder-lang"
          />
        </div>
        <div
          v-if="b.job.value"
          class="flex min-w-48 flex-1 items-center gap-3 text-sm"
          role="status"
          data-testid="ai-progress"
        >
          <UIcon
            name="i-lucide-sparkles"
            class="size-4 shrink-0 text-primary"
          />
          <span class="shrink-0">AI is writing {{ b.job.value.steps.length }} {{ b.job.value.steps.length === 1 ? 'step' : 'steps' }}</span>
          <UProgress
            :model-value="Math.max(3, b.job.value.progress)"
            size="sm"
            class="max-w-60"
          />
        </div>
        <p
          v-if="b.error.value"
          class="flex min-w-0 flex-1 items-center gap-2 text-sm text-error"
          role="alert"
        >
          <span class="truncate">{{ b.error.value }}</span>
          <UButton
            label="Try again"
            color="error"
            variant="soft"
            size="xs"
            @click="b.flush()"
          />
        </p>
      </div>
    </template>
    <template #body>
      <div class="flex min-h-0 flex-1">
        <aside
          class="w-full shrink-0 overflow-y-auto border-default bg-muted p-4 lg:w-96 lg:border-e"
          :class="b.selection.value ? 'hidden lg:block' : ''"
        >
          <BuilderOutline />
        </aside>
        <main
          class="min-w-0 flex-1 overflow-y-auto bg-muted p-4 sm:p-6"
          :class="b.selection.value ? '' : 'hidden lg:block'"
          data-testid="editor"
        >
          <div class="mx-auto max-w-3xl space-y-4 pb-16">
            <UButton
              icon="i-lucide-arrow-left"
              label="Outline"
              color="neutral"
              variant="ghost"
              class="-ms-2 lg:hidden"
              data-testid="back-to-outline"
              @click="b.go(null)"
            />
            <template v-if="b.step.value">
              <div
                v-if="b.writing(b.step.value.id)"
                class="grid min-h-80 place-items-center rounded-2xl border border-default bg-default p-8 text-center"
              >
                <div class="space-y-3">
                  <UIcon
                    name="i-lucide-sparkles"
                    class="size-10 animate-pulse text-primary"
                  />
                  <h2 class="text-lg font-bold text-highlighted">
                    AI is writing “{{ b.name(b.step.value.title) }}”
                  </h2>
                  <p class="text-muted">
                    It opens here when it is done. Meanwhile you can work on other steps.
                  </p>
                </div>
              </div>
              <Suspense
                v-else
                :timeout="0"
              >
                <BuilderStepEditor
                  :key="b.step.value.id"
                  :step="b.step.value"
                />
                <template #fallback>
                  <USkeleton class="h-96 rounded-2xl" />
                </template>
              </Suspense>
            </template>
            <BuilderUnitForm
              v-else-if="b.unit.value"
              :key="`u${b.unit.value.id}`"
              :unit="b.unit.value"
            />
            <BuilderLevelForm
              v-else-if="b.level.value"
              :key="`l${b.level.value.id}`"
              :level="b.level.value"
            />
            <BuilderCourseForm v-else-if="b.selection.value?.type === 'course'" />
            <div
              v-else
              class="space-y-5 py-10 text-center"
            >
              <img
                src="/img/mascot-think.webp"
                alt=""
                class="mx-auto size-36 object-contain"
              >
              <div class="space-y-1.5">
                <h2 class="text-xl font-bold text-highlighted">
                  {{ b.data.value.steps.length ? 'Choose something to edit' : 'Start with a plan' }}
                </h2>
                <p class="mx-auto max-w-md text-muted">
                  {{ b.data.value.steps.length ? 'Click a level, a unit or a lesson in the outline. What you change is saved by itself.' : 'Let AI plan the first units and write their lessons, or add a unit yourself.' }}
                </p>
              </div>
              <div
                v-if="!b.data.value.steps.length"
                class="flex flex-wrap justify-center gap-2.5"
              >
                <UButton
                  icon="i-lucide-sparkles"
                  label="Generate with AI"
                  size="lg"
                  @click="aiOpen = true"
                />
                <UButton
                  icon="i-lucide-plus"
                  label="Add a unit"
                  color="neutral"
                  variant="outline"
                  size="lg"
                  @click="b.add('unit', { levelId: b.levelId.value })"
                />
              </div>
            </div>
          </div>
        </main>
      </div>
      <BuilderAiCourse v-model:open="aiOpen" />
      <UModal
        :open="!!b.deleting.value"
        :title="deletion?.title ?? ''"
        :description="deletion?.text ?? ''"
        @update:open="v => { if (!v) b.deleting.value = null }"
      >
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Keep it"
              color="neutral"
              variant="ghost"
              @click="b.deleting.value = null"
            />
            <UButton
              label="Delete"
              color="error"
              data-testid="confirm-delete"
              @click="b.remove()"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
