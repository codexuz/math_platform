<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const isNew = computed(() => route.params.id === 'new')
const id = computed(() => Number(route.params.id))
useSeoMeta({ title: () => `${isNew.value ? 'New story' : 'Story'} · Admin`, robots: 'noindex' })
const { ok, fail } = useAdminToast()

type Lang = 'uz' | 'ru' | 'en'
const LANGS: { key: Lang, label: string }[] = [{ key: 'uz', label: 'O‘zbekcha' }, { key: 'ru', label: 'Русский' }, { key: 'en', label: 'English' }]
interface Loc3 { uz: string, ru: string, en: string }
interface SlideForm { key: number, id?: number, imageUrl: string, caption: Loc3, linkUrl: string, linkLabel: Loc3, durationSec: number, background: string, views?: number, clicks?: number }
interface StoryForm { title: Loc3, coverUrl: string, status: 'draft' | 'published', exams: PrepExam[], startsAt: string, endsAt: string, slides: SlideForm[] }

const loc3 = (v: unknown): Loc3 => {
  const o = (v ?? {}) as Partial<Loc3>
  return { uz: o.uz ?? '', ru: o.ru ?? '', en: o.en ?? '' }
}
const localInput = (iso: unknown) => {
  if (typeof iso !== 'string' || !iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}
let keys = 0
const blankSlide = (): SlideForm => ({ key: ++keys, imageUrl: '', caption: loc3(null), linkUrl: '', linkLabel: loc3(null), durationSec: 5, background: '#1E90FF' })
const form = ref<StoryForm>({ title: loc3(null), coverUrl: '', status: 'draft', exams: [], startsAt: '', endsAt: '', slides: [blankSlide()] })

if (!isNew.value) {
  try {
    const s = await $fetch<Record<string, unknown> & { slides: Record<string, unknown>[] }>(`/api/admin/stories/${id.value}`, { headers: useRequestHeaders(['cookie']) })
    form.value = {
      title: loc3(s.title),
      coverUrl: String(s.coverUrl ?? ''),
      status: s.status === 'published' ? 'published' : 'draft',
      exams: (s.exams as PrepExam[]) ?? [],
      startsAt: localInput(s.startsAt),
      endsAt: localInput(s.endsAt),
      slides: s.slides.map(sl => ({
        key: ++keys,
        id: Number(sl.id),
        imageUrl: String(sl.imageUrl),
        caption: loc3(sl.caption),
        linkUrl: String(sl.linkUrl ?? ''),
        linkLabel: loc3(sl.linkLabel),
        durationSec: Number(sl.durationSec),
        background: String(sl.background),
        views: Number(sl.views),
        clicks: Number(sl.clicks)
      }))
    }
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'No such story' })
  }
}

const lang = ref<Lang>('uz')
const current = ref(0)
const slide = computed(() => form.value.slides[current.value])
const examItems = PREP_EXAMS.map(e => ({ label: examByKey(e)?.short ?? e, value: e }))

function addSlide() {
  const last = form.value.slides.at(-1)
  form.value.slides.push({ ...blankSlide(), background: last?.background ?? '#1E90FF', durationSec: last?.durationSec ?? 5 })
  current.value = form.value.slides.length - 1
}
function moveSlide(i: number, d: number) {
  const j = i + d
  const list = form.value.slides
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  current.value = j
}
function removeSlide(i: number) {
  form.value.slides.splice(i, 1)
  current.value = Math.max(0, Math.min(current.value, form.value.slides.length - 1))
}

// Pictures: the cover, or the current slide's picture.
const picking = ref<'cover' | 'slide' | null>(null)
const pickerOpen = computed({ get: () => picking.value !== null, set: (v) => { if (!v) picking.value = null } })
function picked(item: MediaItem) {
  if (picking.value === 'cover') form.value.coverUrl = item.thumbUrl ?? item.url
  else if (slide.value) slide.value.imageUrl = item.url
  picking.value = null
}

const saving = ref(false)
async function save() {
  saving.value = true
  const clean = (l: Loc3) => (l.uz || l.ru || l.en ? { uz: l.uz, ru: l.ru, en: l.en } : null)
  const body = {
    title: form.value.title,
    coverUrl: form.value.coverUrl,
    status: form.value.status,
    exams: form.value.exams,
    startsAt: form.value.startsAt ? new Date(form.value.startsAt).toISOString() : null,
    endsAt: form.value.endsAt ? new Date(form.value.endsAt).toISOString() : null,
    slides: form.value.slides.map(s => ({ id: s.id, imageUrl: s.imageUrl, caption: clean(s.caption), linkUrl: s.linkUrl || null, linkLabel: clean(s.linkLabel), durationSec: s.durationSec, background: s.background }))
  }
  try {
    if (isNew.value) {
      const row = await $fetch<{ id: number }>('/api/admin/stories', { method: 'POST', body })
      ok('Story created')
      await navigateTo(`/admin/stories/${row.id}`, { replace: true })
    } else {
      await $fetch(`/api/admin/stories/${id.value}`, { method: 'PUT', body })
      ok('Story saved')
      // New slides now have ids; read them back.
      const s = await $fetch<{ slides: { id: number }[] }>(`/api/admin/stories/${id.value}`)
      form.value.slides.forEach((sl, i) => { sl.id = s.slides[i]?.id })
    }
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
const removeOpen = ref(false)
async function remove() {
  try {
    await $fetch(`/api/admin/stories/${id.value}`, { method: 'DELETE' })
    ok('Story deleted')
    await navigateTo('/admin/stories')
  } catch (e) {
    fail(e)
  }
}

/** The slide as a student would see it, in the language being edited. */
const previewSlide = computed<StorySlideView | null>(() => {
  const s = slide.value
  if (!s) return null
  const pick = (l: Loc3) => l[lang.value] || l.uz || null
  return { id: s.id ?? 0, imageUrl: s.imageUrl || '/img/empty.webp', caption: pick(s.caption), linkUrl: s.linkUrl || null, linkLabel: pick(s.linkLabel), durationSec: s.durationSec, background: s.background }
})
const firstViews = computed(() => form.value.slides[0]?.views ?? 0)
const SWATCHES = ['#1E90FF', '#0F172A', '#16A34A', '#F97316', '#DB2777', '#7C3AED', '#FACC15', '#FFFFFF']
</script>

<template>
  <UDashboardPanel id="admin-story">
    <template #header>
      <AdminNavbar :title="isNew ? 'New story' : form.title.uz || 'Story'">
        <template #right>
          <UButton
            icon="i-lucide-arrow-left"
            label="Stories"
            to="/admin/stories"
            color="neutral"
            variant="ghost"
          />
          <UButton
            v-if="!isNew"
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            aria-label="Delete"
            @click="removeOpen = true"
          />
          <UButton
            label="Save"
            icon="i-lucide-check"
            :loading="saving"
            data-testid="story-save"
            @click="save"
          />
        </template>
      </AdminNavbar>
      <UDashboardToolbar>
        <div class="flex items-center gap-3 py-1">
          <span class="text-sm text-muted">Texts in</span>
          <UTabs
            v-model="lang"
            :items="LANGS.map(l => ({ label: l.label, value: l.key }))"
            :content="false"
            size="xs"
          />
        </div>
      </UDashboardToolbar>
    </template>
    <template #body>
      <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div class="space-y-4">
          <UCard>
            <div class="flex flex-wrap items-start gap-5">
              <div class="space-y-1.5">
                <p class="text-sm font-medium">
                  Cover
                </p>
                <button
                  type="button"
                  class="story-ring grid size-24 place-items-center rounded-full p-[3px]"
                  data-testid="story-cover"
                  @click="picking = 'cover'"
                >
                  <span class="grid size-full place-items-center overflow-hidden rounded-full border-2 border-default bg-elevated">
                    <img
                      v-if="form.coverUrl"
                      :src="form.coverUrl"
                      alt=""
                      class="size-full object-cover"
                    >
                    <UIcon
                      v-else
                      name="i-lucide-image-plus"
                      class="size-6 text-muted"
                    />
                  </span>
                </button>
              </div>
              <div class="grid min-w-64 flex-1 gap-4 sm:grid-cols-2">
                <UFormField
                  :label="`Title (${lang})`"
                  :required="lang === 'uz'"
                  :hint="`${form.title[lang].length}/40`"
                  help="Under the circle; keep it short."
                >
                  <UInput
                    v-model="form.title[lang]"
                    :maxlength="40"
                    :placeholder="lang === 'uz' ? '' : form.title.uz"
                    class="w-full"
                    data-testid="story-title"
                  />
                </UFormField>
                <UFormField label="Published">
                  <div class="flex h-8 items-center gap-2">
                    <USwitch
                      :model-value="form.status === 'published'"
                      data-testid="story-published"
                      @update:model-value="v => form.status = v ? 'published' : 'draft'"
                    />
                    <span class="text-sm text-muted">{{ form.status === 'published' ? 'Students see it' : 'Draft' }}</span>
                  </div>
                </UFormField>
                <UFormField
                  label="Students"
                  help="None ticked: everyone."
                >
                  <UCheckboxGroup
                    v-model="form.exams"
                    :items="examItems"
                    orientation="horizontal"
                  />
                </UFormField>
                <div class="grid grid-cols-2 gap-2">
                  <UFormField label="From">
                    <UInput
                      v-model="form.startsAt"
                      type="datetime-local"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Until">
                    <UInput
                      v-model="form.endsAt"
                      type="datetime-local"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                </div>
              </div>
            </div>
          </UCard>

          <UCard>
            <template #header>
              <div class="flex items-center justify-between">
                <p class="font-semibold text-highlighted">
                  Slides
                </p>
                <UButton
                  label="Add slide"
                  icon="i-lucide-plus"
                  size="sm"
                  :disabled="form.slides.length >= 20"
                  data-testid="add-slide"
                  @click="addSlide"
                />
              </div>
            </template>
            <div class="flex gap-2 overflow-x-auto pb-2">
              <button
                v-for="(s, i) in form.slides"
                :key="s.key"
                type="button"
                class="relative aspect-[9/16] w-16 shrink-0 overflow-hidden rounded-lg ring-2 transition"
                :class="i === current ? 'ring-primary' : 'ring-transparent hover:ring-accented'"
                :style="{ background: s.background }"
                :aria-label="`Slide ${i + 1}`"
                :data-testid="`slide-thumb-${i}`"
                @click="current = i"
              >
                <img
                  v-if="s.imageUrl"
                  :src="s.imageUrl"
                  alt=""
                  class="size-full object-contain"
                >
                <span class="absolute start-1 top-1 rounded bg-black/55 px-1 text-[0.6rem] font-bold text-white">{{ i + 1 }}</span>
              </button>
            </div>

            <div
              v-if="slide"
              class="mt-3 space-y-4 border-t border-default pt-4"
            >
              <div class="flex flex-wrap items-center gap-2">
                <p class="me-auto text-sm font-semibold text-highlighted">
                  Slide {{ current + 1 }}
                  <span
                    v-if="slide.views !== undefined"
                    class="ms-2 font-normal text-muted"
                  >{{ slide.views }} views<template v-if="current > 0 && firstViews"> ({{ Math.round((slide.views / firstViews) * 100) }}% of the first)</template> · {{ slide.clicks }} link taps</span>
                </p>
                <UButton
                  icon="i-lucide-arrow-left"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  :disabled="current === 0"
                  aria-label="Move earlier"
                  @click="moveSlide(current, -1)"
                />
                <UButton
                  icon="i-lucide-arrow-right"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  :disabled="current === form.slides.length - 1"
                  aria-label="Move later"
                  @click="moveSlide(current, 1)"
                />
                <UButton
                  icon="i-lucide-trash-2"
                  size="xs"
                  color="error"
                  variant="ghost"
                  aria-label="Remove slide"
                  @click="removeSlide(current)"
                />
              </div>
              <div class="grid gap-4 sm:grid-cols-[9rem_1fr]">
                <button
                  type="button"
                  class="grid aspect-[9/16] w-36 place-items-center overflow-hidden rounded-xl border border-dashed border-accented hover:border-primary"
                  :style="{ background: slide.background }"
                  data-testid="slide-image"
                  @click="picking = 'slide'"
                >
                  <img
                    v-if="slide.imageUrl"
                    :src="slide.imageUrl"
                    alt=""
                    class="size-full object-contain"
                  >
                  <span
                    v-else
                    class="flex flex-col items-center gap-1 rounded-lg bg-white/85 px-2 py-1.5 text-xs text-gray-700"
                  ><UIcon
                    name="i-lucide-image-plus"
                    class="size-5"
                  />Picture (9:16)</span>
                </button>
                <div class="space-y-4">
                  <UFormField
                    :label="`Caption (${lang})`"
                    :hint="`${slide.caption[lang].length}/220`"
                  >
                    <UTextarea
                      v-model="slide.caption[lang]"
                      :maxlength="220"
                      :rows="2"
                      autoresize
                      :placeholder="lang === 'uz' ? 'Text over the picture (optional)' : slide.caption.uz"
                      class="w-full"
                      data-testid="slide-caption"
                    />
                  </UFormField>
                  <div class="grid gap-4 sm:grid-cols-2">
                    <UFormField
                      label="Button link"
                      help="https://… or an app page such as /app/practice"
                    >
                      <UInput
                        v-model="slide.linkUrl"
                        placeholder="Optional"
                        class="w-full"
                        data-testid="slide-link"
                      />
                    </UFormField>
                    <UFormField
                      :label="`Button text (${lang})`"
                      :hint="`${slide.linkLabel[lang].length}/30`"
                    >
                      <UInput
                        v-model="slide.linkLabel[lang]"
                        :maxlength="30"
                        :disabled="!slide.linkUrl"
                        :placeholder="lang === 'uz' ? 'Batafsil' : slide.linkLabel.uz"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField
                      label="Seconds on screen"
                      :help="`${STORY_MIN_SEC}–${STORY_MAX_SEC}`"
                    >
                      <UInputNumber
                        v-model="slide.durationSec"
                        :min="STORY_MIN_SEC"
                        :max="STORY_MAX_SEC"
                      />
                    </UFormField>
                    <UFormField
                      label="Background"
                      help="Shows around a picture that is not 9:16."
                    >
                      <div class="flex flex-wrap items-center gap-1.5">
                        <button
                          v-for="c in SWATCHES"
                          :key="c"
                          type="button"
                          class="size-6 rounded-full ring-1 ring-default"
                          :class="slide.background.toUpperCase() === c ? 'outline-2 outline-offset-2 outline-primary' : ''"
                          :style="{ background: c }"
                          :aria-label="c"
                          @click="slide.background = c"
                        />
                        <input
                          v-model="slide.background"
                          type="color"
                          class="size-7 cursor-pointer rounded border-0 bg-transparent p-0"
                          aria-label="Other colour"
                        >
                      </div>
                    </UFormField>
                  </div>
                </div>
              </div>
            </div>
          </UCard>
        </div>

        <div class="xl:sticky xl:top-0 xl:self-start">
          <UCard :ui="{ body: 'flex justify-center bg-elevated/40' }">
            <template #header>
              <p class="font-semibold text-highlighted">
                Preview
              </p>
              <p class="text-xs text-muted">
                Slide {{ current + 1 }} of {{ form.slides.length }}, in {{ LANGS.find(l => l.key === lang)?.label }}.
              </p>
            </template>
            <div
              class="relative aspect-[9/16] w-64 overflow-hidden rounded-2xl bg-black shadow-lg"
              data-testid="story-preview"
            >
              <StorySlide
                v-if="previewSlide"
                :slide="previewSlide"
                preview
              />
              <div class="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/55 to-transparent px-2.5 pb-6 pt-2.5">
                <div class="flex gap-1">
                  <div
                    v-for="(s, i) in form.slides"
                    :key="s.key"
                    class="h-[3px] flex-1 rounded-full"
                    :class="i <= current ? 'bg-white' : 'bg-white/35'"
                  />
                </div>
                <div class="mt-2 flex items-center gap-2">
                  <img
                    v-if="form.coverUrl"
                    :src="form.coverUrl"
                    alt=""
                    class="size-6 rounded-full object-cover"
                  >
                  <span class="truncate text-xs font-semibold text-white">{{ form.title[lang] || form.title.uz || 'Title' }}</span>
                </div>
              </div>
            </div>
          </UCard>
        </div>
      </div>

      <AdminMediaPicker
        v-model:open="pickerOpen"
        kind="image"
        @pick="picked"
      />
      <UModal
        v-model:open="removeOpen"
        title="Delete this story?"
        description="Its slides go too. This cannot be undone."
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

<style scoped>
.story-ring {
  background: conic-gradient(from 210deg, #1e90ff, #22d3ee, #facc15, #f97316, #ec4899, #8b5cf6, #1e90ff);
}
</style>
