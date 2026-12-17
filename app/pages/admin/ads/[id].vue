<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const isNew = computed(() => route.params.id === 'new')
const id = computed(() => Number(route.params.id))
useSeoMeta({ title: () => `${isNew.value ? 'New ad' : 'Ad'} · Admin`, robots: 'noindex' })
const { ok, fail } = useAdminToast()

const blank: AdForm = { name: '', format: 'native', placements: ['home_feed'], status: 'paused', title: '', body: '', cta: '', url: 'https://', imageUrl: null, imageWideUrl: null, advertiser: '', weight: 1, exams: [], startsAt: '', endsAt: '', maxViews: null }
const form = ref<AdForm>({ ...blank })
const counts = ref<{ views: number, clicks: number } | null>(null)
if (!isNew.value) {
  try {
    const a = await $fetch<Record<string, unknown>>(`/api/admin/ads/${id.value}`, { headers: useRequestHeaders(['cookie']) })
    form.value = adToForm(a)
    counts.value = { views: Number(a.views), clicks: Number(a.clicks) }
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'No such ad' })
  }
}

const FORMATS: { value: AdFormat, label: string, description: string, icon: string }[] = [
  { value: 'native', label: 'Native', description: 'A card in the page: picture, title, text and a button.', icon: 'i-lucide-newspaper' },
  { value: 'display', label: 'Display', description: 'A picture banner; the picture is the ad.', icon: 'i-lucide-image' },
  { value: 'text', label: 'Text', description: 'A title, the site and a line, like a search ad.', icon: 'i-lucide-type' },
  { value: 'anchor', label: 'Bottom bar', description: 'A slim bar at the bottom of the screen that can be closed.', icon: 'i-lucide-panel-bottom' },
  { value: 'interstitial', label: 'Full screen', description: 'A large card between a finished test and its results.', icon: 'i-lucide-maximize' }
]
const placementsFor = computed(() => AD_PLACEMENTS.filter(p => p.formats.includes(form.value.format)))
// Changing the format drops placements that cannot show it.
watch(() => form.value.format, (f) => {
  form.value.placements = form.value.placements.filter(p => placementDef(p)?.formats.includes(f))
  if (!form.value.placements.length && placementsFor.value[0]) form.value.placements = [placementsFor.value[0].key]
})
const needsTitle = computed(() => form.value.format !== 'display')
const examItems = PREP_EXAMS.map(e => ({ label: examByKey(e)?.short ?? e, value: e }))

const picking = ref<'imageUrl' | 'imageWideUrl' | null>(null)
const pickerOpen = computed({ get: () => picking.value !== null, set: (v) => { if (!v) picking.value = null } })
function picked(item: MediaItem) {
  if (picking.value) form.value[picking.value] = item.url
  picking.value = null
}

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    const body = formToAd(form.value)
    if (isNew.value) {
      const row = await $fetch<{ id: number }>('/api/admin/ads', { method: 'POST', body })
      ok('Ad created')
      await navigateTo(`/admin/ads/${row.id}`, { replace: true })
    } else {
      await $fetch(`/api/admin/ads/${id.value}`, { method: 'PUT', body })
      ok('Ad saved')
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
    await $fetch(`/api/admin/ads/${id.value}`, { method: 'DELETE' })
    ok('Ad deleted')
    await navigateTo('/admin/ads')
  } catch (e) {
    fail(e)
  }
}

/** The ad as students would get it, for the preview. */
const previewAd = computed<PublicAd>(() => ({
  id: 0,
  format: form.value.format,
  title: form.value.title || (needsTitle.value ? 'Your title' : null),
  body: form.value.body || null,
  cta: form.value.cta || null,
  imageUrl: form.value.imageUrl,
  imageWideUrl: form.value.format === 'display' ? form.value.imageWideUrl : null,
  advertiser: form.value.advertiser || null,
  domain: adDomain(form.value.url)
}))
const previewMode = ref<'phone' | 'wide'>('phone')
const previewWide = computed(() => previewMode.value === 'wide')
const canPreview = computed(() => form.value.format !== 'display' || !!(form.value.imageUrl || form.value.imageWideUrl))
</script>

<template>
  <UDashboardPanel id="admin-ad">
    <template #header>
      <AdminNavbar :title="isNew ? 'New ad' : form.name || 'Ad'">
        <template #right>
          <UButton
            icon="i-lucide-arrow-left"
            label="Ads"
            to="/admin/ads"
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
            data-testid="ad-save"
            @click="save"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div class="space-y-4">
          <UCard>
            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField
                label="Name"
                help="Only you see it."
                required
              >
                <UInput
                  v-model="form.name"
                  class="w-full"
                  data-testid="ad-name"
                />
              </UFormField>
              <UFormField label="Running">
                <div class="flex h-8 items-center gap-2">
                  <USwitch
                    :model-value="form.status === 'active'"
                    data-testid="ad-active"
                    @update:model-value="v => form.status = v ? 'active' : 'paused'"
                  />
                  <span class="text-sm text-muted">{{ form.status === 'active' ? 'Shown to students' : 'Paused' }}</span>
                </div>
              </UFormField>
            </div>
          </UCard>

          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Format
              </p>
            </template>
            <URadioGroup
              v-model="form.format"
              :items="FORMATS"
              variant="card"
              indicator="hidden"
              :ui="{ fieldset: 'grid gap-2 sm:grid-cols-2 lg:grid-cols-3', item: 'items-start' }"
              data-testid="ad-format"
            />
          </UCard>

          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                What it says
              </p>
            </template>
            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField
                label="Title"
                :required="needsTitle"
                class="sm:col-span-2"
                :hint="`${form.title.length}/90`"
              >
                <UInput
                  v-model="form.title"
                  :maxlength="90"
                  class="w-full"
                  data-testid="ad-title"
                />
              </UFormField>
              <UFormField
                v-if="form.format !== 'display'"
                label="Text"
                class="sm:col-span-2"
                :hint="`${form.body.length}/300`"
              >
                <UTextarea
                  v-model="form.body"
                  :maxlength="300"
                  :rows="3"
                  autoresize
                  class="w-full"
                  data-testid="ad-body"
                />
              </UFormField>
              <UFormField
                label="Link"
                required
                class="sm:col-span-2"
                help="Where a tap leads. Opens in a new tab."
              >
                <UInput
                  v-model="form.url"
                  type="url"
                  class="w-full"
                  data-testid="ad-url"
                />
              </UFormField>
              <UFormField
                v-if="['native', 'anchor', 'interstitial'].includes(form.format)"
                label="Button"
                hint="e.g. Learn more"
              >
                <UInput
                  v-model="form.cta"
                  :maxlength="30"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                v-if="form.format !== 'text'"
                label="Advertiser"
              >
                <UInput
                  v-model="form.advertiser"
                  :maxlength="80"
                  class="w-full"
                />
              </UFormField>
            </div>
          </UCard>

          <UCard v-if="form.format !== 'text'">
            <template #header>
              <p class="font-semibold text-highlighted">
                Pictures
              </p>
              <p class="text-xs text-muted">
                Uploads are compressed (WebP) when saved.
                <template v-if="form.format === 'display'">
                  A banner for phones (about 2:1) and, if you like, a wider one for computers (about 6:1).
                </template>
              </p>
            </template>
            <div class="flex flex-wrap gap-4">
              <div
                v-for="k in (form.format === 'display' ? ['imageUrl', 'imageWideUrl'] as const : ['imageUrl'] as const)"
                :key="k"
                class="space-y-2"
              >
                <p class="text-sm font-medium">
                  {{ k === 'imageWideUrl' ? 'Wide screens' : form.format === 'display' ? 'Phones' : 'Picture' }}
                </p>
                <button
                  type="button"
                  class="grid h-32 place-items-center overflow-hidden rounded-xl border border-dashed border-accented bg-elevated/50 hover:border-primary"
                  :class="k === 'imageWideUrl' ? 'w-80' : 'w-56'"
                  :data-testid="`ad-${k}`"
                  @click="picking = k"
                >
                  <img
                    v-if="form[k]"
                    :src="form[k]!"
                    alt=""
                    class="size-full object-cover"
                  >
                  <span
                    v-else
                    class="flex flex-col items-center gap-1 text-sm text-muted"
                  ><UIcon
                    name="i-lucide-image-plus"
                    class="size-6"
                  />Choose a picture</span>
                </button>
                <UButton
                  v-if="form[k]"
                  label="Remove"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  icon="i-lucide-x"
                  @click="form[k] = null"
                />
              </div>
            </div>
          </UCard>

          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Where and when
              </p>
            </template>
            <div class="space-y-4">
              <UFormField
                label="Placements"
                :help="placementsFor.length ? undefined : 'No placement takes this format.'"
              >
                <UCheckboxGroup
                  v-model="form.placements"
                  :items="placementsFor.map(p => ({ label: p.label, description: p.where, value: p.key }))"
                  data-testid="ad-placements"
                />
              </UFormField>
              <UFormField
                label="Students"
                help="Only students preparing for these exams see it. None ticked: everyone (signed out visitors too)."
              >
                <UCheckboxGroup
                  v-model="form.exams"
                  :items="examItems"
                  orientation="horizontal"
                />
              </UFormField>
              <div class="grid gap-4 sm:grid-cols-2">
                <UFormField label="Starts">
                  <UInput
                    v-model="form.startsAt"
                    type="datetime-local"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Ends">
                  <UInput
                    v-model="form.endsAt"
                    type="datetime-local"
                    class="w-full"
                  />
                </UFormField>
                <UFormField
                  label="Weight"
                  help="How often it is picked against other ads in the same place (1–100)."
                >
                  <UInputNumber
                    v-model="form.weight"
                    :min="1"
                    :max="100"
                  />
                </UFormField>
                <UFormField
                  label="Stop after views"
                  help="Empty: no limit."
                >
                  <UInputNumber
                    v-model="form.maxViews"
                    :min="1"
                    placeholder="No limit"
                  />
                </UFormField>
              </div>
            </div>
          </UCard>
        </div>

        <div class="space-y-4 xl:sticky xl:top-0 xl:self-start">
          <UCard
            v-if="counts"
            variant="subtle"
          >
            <div class="grid grid-cols-3 text-center">
              <div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ counts.views }}
                </p>
                <p class="text-xs text-muted">
                  views
                </p>
              </div>
              <div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ counts.clicks }}
                </p>
                <p class="text-xs text-muted">
                  clicks
                </p>
              </div>
              <div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ counts.views ? `${((counts.clicks / counts.views) * 100).toFixed(1)}%` : '—' }}
                </p>
                <p class="text-xs text-muted">
                  CTR
                </p>
              </div>
            </div>
          </UCard>
          <UCard :ui="{ body: 'bg-elevated/40' }">
            <template #header>
              <div class="flex items-center justify-between">
                <p class="font-semibold text-highlighted">
                  Preview
                </p>
                <UTabs
                  v-if="form.format === 'display'"
                  v-model="previewMode"
                  :items="[{ label: 'Phone', value: 'phone' }, { label: 'Wide', value: 'wide' }]"
                  :content="false"
                  size="xs"
                />
              </div>
            </template>
            <div
              class="mx-auto"
              :class="previewWide && form.format === 'display' ? 'w-full' : 'max-w-[22rem]'"
              data-testid="ad-preview"
            >
              <div
                v-if="canPreview && (form.format !== 'display' || !previewWide || form.imageWideUrl)"
                class="game"
              >
                <AdCard
                  :ad="previewWide ? previewAd : { ...previewAd, imageWideUrl: null }"
                  placement="home_top"
                  preview
                />
              </div>
              <p
                v-else
                class="py-8 text-center text-sm text-muted"
              >
                Choose a picture to see the ad.
              </p>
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
        title="Delete this ad?"
        description="This cannot be undone. Its views and clicks leave the statistics too."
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
