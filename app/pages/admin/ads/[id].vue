<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const isNew = computed(() => route.params.id === 'new')
const id = computed(() => Number(route.params.id))
useSeoMeta({ title: () => `${isNew.value ? 'New item' : 'News and ads'} · Admin`, robots: 'noindex' })
const { ok, fail } = useAdminToast()

const words = () => ({ title: '', body: '', cta: '' })
const blank: AdForm = { name: '', kind: 'news', format: 'sheet', placements: ['home'], status: 'paused', text: { uz: words(), ru: words(), en: words() }, url: '', countdownSec: 5, repeat: 'once', imageUrl: null, imageWideUrl: null, advertiser: '', weight: 1, startsAt: '', endsAt: '', maxViews: null }
const form = ref<AdForm>({ ...blank })
const counts = ref<{ views: number, clicks: number } | null>(null)
if (!isNew.value) {
  try {
    const a = await $fetch<Record<string, unknown>>(`/api/admin/ads/${id.value}`, { headers: useRequestHeaders(['cookie']) })
    form.value = adToForm(a)
    counts.value = { views: Number(a.views), clicks: Number(a.clicks) }
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }
}

const KINDS: { value: AdKind, label: string, description: string, icon: string }[] = [
  { value: 'news', label: 'News', description: 'Your own announcements and courses. Always runs.', icon: 'i-lucide-megaphone' },
  { value: 'ad', label: 'Ad', description: 'For somebody else, marked as an ad. Runs while ads are on.', icon: 'i-lucide-badge-percent' }
]
const FORMATS: { value: AdFormat, label: string, description: string, icon: string }[] = [
  { value: 'sheet', label: 'Bottom sheet', description: 'Slides up over the screen, with a countdown.', icon: 'i-lucide-panel-bottom-open' },
  { value: 'interstitial', label: 'Full page', description: 'Fills the screen with a large picture, with a countdown.', icon: 'i-lucide-smartphone' },
  { value: 'native', label: 'Card', description: 'A card in the page: picture, title, text and a button.', icon: 'i-lucide-newspaper' },
  { value: 'display', label: 'Banner', description: 'A picture banner; the picture says it all.', icon: 'i-lucide-image' },
  { value: 'text', label: 'Text', description: 'A title, the site and a line, like a search ad.', icon: 'i-lucide-type' },
  { value: 'anchor', label: 'Bottom bar', description: 'A slim bar on the results page that can be closed.', icon: 'i-lucide-panel-bottom' }
]
const popup = computed(() => isPopup(form.value.format))
const REPEATS: { value: AdRepeat, label: string }[] = [
  { value: 'once', label: 'Once' },
  { value: 'daily', label: 'Once a day' },
  { value: 'always', label: 'Every time' }
]
type Lang = 'uz' | 'ru' | 'en'
const LANGS: { value: Lang, label: string }[] = [{ value: 'uz', label: 'O‘zbekcha' }, { value: 'ru', label: 'Русский' }, { value: 'en', label: 'English' }]
const lang = ref<Lang>('uz')
const text = computed(() => form.value.text[lang.value])
const placementsFor = computed(() => AD_PLACEMENTS.filter(p => p.formats.includes(form.value.format)))
// Changing the format drops placements that cannot show it.
watch(() => form.value.format, (f) => {
  form.value.placements = form.value.placements.filter(p => placementDef(p)?.formats.includes(f))
  if (!form.value.placements.length && placementsFor.value[0]) form.value.placements = [placementsFor.value[0].key]
})
const needsTitle = computed(() => form.value.format !== 'display')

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
      ok('Created')
      await navigateTo(`/admin/ads/${row.id}`, { replace: true })
    } else {
      await $fetch(`/api/admin/ads/${id.value}`, { method: 'PUT', body })
      ok('Saved')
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
    ok('Deleted')
    await navigateTo('/admin/ads')
  } catch (e) {
    fail(e)
  }
}

/** As learners get it in the language being written, for the preview. */
const previewAd = computed<PublicAd>(() => ({
  id: 0,
  kind: form.value.kind,
  format: form.value.format,
  title: text.value.title || form.value.text.uz.title || (needsTitle.value ? 'Your title' : null),
  body: text.value.body || form.value.text.uz.body || null,
  cta: text.value.cta || form.value.text.uz.cta || null,
  url: form.value.url || null,
  countdownSec: form.value.countdownSec,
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
      <AdminNavbar :title="isNew ? 'New item' : form.name || 'News and ads'">
        <template #right>
          <UButton
            icon="i-lucide-arrow-left"
            label="News and ads"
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
                What it is
              </p>
            </template>
            <URadioGroup
              v-model="form.kind"
              :items="KINDS"
              variant="card"
              indicator="hidden"
              :ui="{ fieldset: 'grid gap-2 sm:grid-cols-2', item: 'items-start' }"
              data-testid="ad-kind"
            />
          </UCard>

          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                How it looks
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
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-semibold text-highlighted">
                  What it says
                </p>
                <UTabs
                  v-model="lang"
                  :items="LANGS"
                  :content="false"
                  size="xs"
                  data-testid="ad-lang"
                />
              </div>
            </template>
            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField
                label="Title"
                :required="needsTitle && lang === 'uz'"
                class="sm:col-span-2"
                :hint="`${text.title.length}/90`"
              >
                <UInput
                  v-model="text.title"
                  :maxlength="90"
                  :placeholder="lang === 'uz' ? '' : form.text.uz.title"
                  class="w-full"
                  data-testid="ad-title"
                />
              </UFormField>
              <UFormField
                v-if="form.format !== 'display'"
                label="Text"
                class="sm:col-span-2"
                :hint="`${text.body.length}/300`"
              >
                <UTextarea
                  v-model="text.body"
                  :maxlength="300"
                  :placeholder="lang === 'uz' ? '' : form.text.uz.body"
                  :rows="3"
                  autoresize
                  class="w-full"
                  data-testid="ad-body"
                />
              </UFormField>
              <UFormField
                label="Button"
                :required="!popup"
                class="sm:col-span-2"
              >
                <LinkPicker
                  v-model="form.url"
                  :optional="popup"
                  data-testid="ad-url"
                />
              </UFormField>
              <UFormField
                v-if="form.url && ['native', 'anchor', 'sheet', 'interstitial'].includes(form.format)"
                label="Button text"
                :hint="`${text.cta.length}/30`"
              >
                <UInput
                  v-model="text.cta"
                  :maxlength="30"
                  :placeholder="lang === 'uz' ? 'Batafsil' : form.text.uz.cta"
                  class="w-full"
                  data-testid="ad-cta"
                />
              </UFormField>
              <UFormField
                v-if="form.format !== 'text' && form.kind === 'ad'"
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
                <template v-else-if="form.format === 'interstitial'">
                  It fills the top of the screen: upright or square pictures fit best.
                </template>
                <template v-else-if="form.format === 'sheet'">
                  Wide pictures (16:9) fit best. A sheet may go without one.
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
              <div class="grid gap-4 sm:grid-cols-2">
                <template v-if="popup">
                  <UFormField
                    label="Countdown"
                    help="Seconds before it can be closed. 0: at once."
                  >
                    <UInputNumber
                      v-model="form.countdownSec"
                      :min="0"
                      :max="COUNTDOWN_MAX"
                      data-testid="ad-countdown"
                    />
                  </UFormField>
                  <UFormField
                    label="One learner gets it"
                    help="On the website and in the app together."
                  >
                    <USelect
                      v-model="form.repeat"
                      :items="REPEATS"
                      class="w-full"
                      data-testid="ad-repeat"
                    />
                  </UFormField>
                </template>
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
              :class="popup ? 'max-w-[20rem]' : previewWide && form.format === 'display' ? 'w-full' : 'max-w-[22rem]'"
              data-testid="ad-preview"
            >
              <div
                v-if="popup"
                class="game relative flex aspect-[9/18] flex-col justify-end overflow-hidden rounded-[2rem] border-4 border-ink/80 bg-ink/45"
                :inert="true"
              >
                <NoticeCard
                  :ad="previewAd"
                  :left="form.countdownSec"
                  preview
                  :class="form.format === 'sheet' ? 'rounded-t-3xl pt-4' : ''"
                />
              </div>
              <div
                v-else-if="canPreview && (form.format !== 'display' || !previewWide || form.imageWideUrl)"
                class="game"
              >
                <AdCard
                  :ad="previewWide ? previewAd : { ...previewAd, imageWideUrl: null }"
                  placement="results"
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
        title="Delete this?"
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
