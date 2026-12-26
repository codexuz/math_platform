<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'News and ads · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

interface Ad { id: number, name: string, kind: AdKind, format: AdFormat, placements: AdPlacement[], status: 'active' | 'paused', title: string | null, imageUrl: string | null, imageWideUrl: string | null, weight: number, startsAt: string | null, endsAt: string | null, maxViews: number | null, views: number, clicks: number }
const { data, refresh } = await useFetch<{ items: Ad[], settings: AdsSettings }>('/api/admin/ads')

const tab = ref<'ads' | 'setup'>('ads')
const tabs = [{ label: 'News and ads', value: 'ads', icon: 'i-lucide-megaphone' }, { label: 'Placements & AdSense', value: 'setup', icon: 'i-lucide-layout-template' }]

const FORMAT_LABELS: Record<AdFormat, string> = { sheet: 'Bottom sheet', interstitial: 'Full page', native: 'Card', display: 'Banner', text: 'Text', anchor: 'Bottom bar' }
const ctr = (a: Ad) => a.views ? `${((a.clicks / a.views) * 100).toFixed(1)}%` : '—'
const nf = new Intl.NumberFormat('en-GB')
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
function running(a: Ad) {
  const now = Date.now()
  if (a.status !== 'active') return { label: 'Paused', color: 'neutral' as const }
  if (a.startsAt && new Date(a.startsAt).getTime() > now) return { label: `From ${date.format(new Date(a.startsAt))}`, color: 'info' as const }
  if (a.endsAt && new Date(a.endsAt).getTime() < now) return { label: 'Ended', color: 'neutral' as const }
  if (a.maxViews && a.views >= a.maxViews) return { label: 'View limit reached', color: 'warning' as const }
  if (!a.placements.length) return { label: 'No placement', color: 'warning' as const }
  if (a.kind === 'ad' && !data.value?.settings.enabled) return { label: 'Ads are off', color: 'warning' as const }
  return { label: 'Running', color: 'success' as const }
}

async function toggle(a: Ad) {
  try {
    const full = await $fetch<Record<string, unknown>>(`/api/admin/ads/${a.id}`)
    await $fetch(`/api/admin/ads/${a.id}`, { method: 'PUT', body: { ...pickAd(full), status: a.status === 'active' ? 'paused' : 'active' } })
    refresh()
  } catch (e) {
    fail(e)
  }
}

const UBadge = resolveComponent('UBadge')
const USwitch = resolveComponent('USwitch')
const columns: TableColumn<Ad>[] = [
  {
    accessorKey: 'name',
    header: 'Item',
    cell: ({ row }) => h('div', { class: 'flex items-center gap-3' }, [
      row.original.imageUrl || row.original.imageWideUrl
        ? h('img', { src: row.original.imageUrl || row.original.imageWideUrl, alt: '', class: 'size-10 shrink-0 rounded-lg object-cover ring-1 ring-default' })
        : h('div', { class: 'grid size-10 shrink-0 place-items-center rounded-lg bg-elevated text-xs font-bold text-muted' }, 'Aa'),
      h('div', { class: 'min-w-0' }, [
        h('p', { class: 'truncate font-medium text-highlighted' }, row.original.name),
        h('p', { class: 'truncate text-xs text-muted' }, `${row.original.kind === 'news' ? 'News' : 'Ad'}, ${FORMAT_LABELS[row.original.format].toLowerCase()} · ${row.original.placements.map(p => placementDef(p)?.label ?? p).join(', ') || 'no placement'}`)
      ])
    ])
  },
  { id: 'state', header: 'State', cell: ({ row }) => h(UBadge, { ...running(row.original), variant: 'subtle' }) },
  { accessorKey: 'views', header: 'Views', cell: ({ row }) => nf.format(row.original.views) + (row.original.maxViews ? ` / ${nf.format(row.original.maxViews)}` : ''), meta: { class: { td: 'tabular' } } },
  { accessorKey: 'clicks', header: 'Clicks', cell: ({ row }) => nf.format(row.original.clicks), meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { id: 'ctr', header: 'CTR', cell: ({ row }) => ctr(row.original), meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { id: 'on', header: 'On', cell: ({ row }) => h('div', { onClick: (e: Event) => e.stopPropagation() }, [h(USwitch, { 'modelValue': row.original.status === 'active', 'aria-label': 'Running', 'onUpdate:modelValue': () => toggle(row.original) })]) }
]

// Placements & AdSense.
const setup = ref<AdsSettings>(structuredClone(toRaw(data.value?.settings ?? DEFAULT_ADS)))
watch(() => data.value?.settings, (s) => { if (s) setup.value = structuredClone(toRaw(s)) })
const providerItems = [{ label: 'My news and ads', value: 'house' }, { label: 'Google AdSense', value: 'adsense' }, { label: 'Off', value: 'off' }]
const saving = ref(false)
async function saveSetup() {
  saving.value = true
  try {
    await $fetch('/api/admin/ads/settings', { method: 'PUT', body: setup.value })
    ok('Ad settings saved')
    refresh()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
const houseCount = (p: AdPlacement) => (data.value?.items ?? []).filter(a => a.status === 'active' && a.placements.includes(p)).length
</script>

<template>
  <UDashboardPanel id="admin-ads">
    <template #header>
      <AdminNavbar title="News and ads">
        <template #right>
          <UButton
            label="New"
            icon="i-lucide-plus"
            to="/admin/ads/new"
            data-testid="new-ad"
          />
        </template>
      </AdminNavbar>
      <UDashboardToolbar>
        <UTabs
          v-model="tab"
          :items="tabs"
          :content="false"
          variant="link"
          size="sm"
          data-testid="ads-tabs"
        />
      </UDashboardToolbar>
    </template>
    <template #body>
      <template v-if="tab === 'ads'">
        <UAlert
          v-if="data && !data.settings.enabled && data.items.some(a => a.kind === 'ad' && a.status === 'active')"
          icon="i-lucide-eye-off"
          color="warning"
          variant="subtle"
          title="Ads are switched off"
          description="Your news still shows. Ads wait until you switch them on under Placements & AdSense."
          :actions="[{ label: 'Open', color: 'warning', variant: 'soft', onClick: () => { tab = 'setup' } }]"
          class="shrink-0"
        />
        <UTable
          :data="data?.items ?? []"
          :columns="columns"
          empty="Nothing yet. Announce a course or some news with “New”."
          :ui="{ tr: 'cursor-pointer' }"
          @select="(_e: Event, row: { original: Ad }) => navigateTo(`/admin/ads/${row.original.id}`)"
        />
      </template>

      <div
        v-else
        class="max-w-4xl space-y-4"
      >
        <UCard class="shrink-0">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="font-semibold text-highlighted">
                Show ads
              </p>
              <p class="text-sm text-muted">
                One switch for every ad, ours and AdSense’s. News does not need it.
              </p>
            </div>
            <USwitch
              v-model="setup.enabled"
              data-testid="ads-enabled"
            />
          </div>
        </UCard>

        <UCard class="shrink-0">
          <template #header>
            <p class="font-semibold text-highlighted">
              Google AdSense
            </p>
            <p class="text-sm text-muted">
              Needed only for placements served by AdSense. The site then also publishes
              <ULink
                to="/ads.txt"
                target="_blank"
                class="text-primary hover:underline"
              >/ads.txt</ULink>
              for it, and AdSense Auto ads (set up in your AdSense account) can add their own bottom-bar and full-screen ads.
            </p>
          </template>
          <UFormField
            label="Publisher id"
            hint="ca-pub-…"
          >
            <UInput
              v-model="setup.adsenseClient"
              placeholder="ca-pub-1234567890123456"
              class="w-full max-w-sm"
              data-testid="adsense-client"
            />
          </UFormField>
        </UCard>

        <UCard class="shrink-0">
          <template #header>
            <p class="font-semibold text-highlighted">
              Placements
            </p>
            <p class="text-sm text-muted">
              Where news and ads can show, and who fills each place. With AdSense, enter the ad unit's slot id (digits).
            </p>
          </template>
          <div class="divide-y divide-default">
            <div
              v-for="p in AD_PLACEMENTS"
              :key="p.key"
              class="grid gap-3 py-3 first:pt-0 last:pb-0 sm:grid-cols-[1fr_11rem_11rem] sm:items-center"
              :data-testid="`placement-${p.key}`"
            >
              <div class="min-w-0">
                <p class="font-medium text-highlighted">
                  {{ p.label }}
                </p>
                <p class="text-xs text-muted">
                  {{ p.where }} · {{ p.formats.map(f => FORMAT_LABELS[f]).join(', ') }}
                  <template v-if="setup.placements[p.key].provider === 'house'">
                    · {{ houseCount(p.key) }} running
                  </template>
                </p>
              </div>
              <USelect
                v-model="setup.placements[p.key].provider"
                :items="p.key === 'home' ? providerItems.filter(i => i.value !== 'adsense') : providerItems"
                class="w-full"
              />
              <UInput
                v-if="setup.placements[p.key].provider === 'adsense' && !['anchor', 'interstitial'].includes(p.key)"
                v-model="setup.placements[p.key].slot"
                placeholder="Slot id"
                inputmode="numeric"
                class="w-full"
              />
              <p
                v-else-if="setup.placements[p.key].provider === 'adsense'"
                class="text-xs text-muted"
              >
                Served by AdSense Auto ads
              </p>
              <span v-else />
            </div>
          </div>
        </UCard>

        <UCard class="shrink-0">
          <template #header>
            <p class="font-semibold text-highlighted">
              How often
            </p>
          </template>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="A sheet or a full page at most every"
              hint="minutes"
            >
              <UInputNumber
                v-model="setup.interstitialEveryMin"
                :min="0"
                :max="1440"
              />
            </UFormField>
            <UFormField
              label="A closed bottom bar stays closed for"
              hint="hours"
            >
              <UInputNumber
                v-model="setup.anchorHideHours"
                :min="0"
                :max="720"
              />
            </UFormField>
          </div>
        </UCard>

        <div class="flex shrink-0 justify-end">
          <UButton
            label="Save"
            icon="i-lucide-check"
            :loading="saving"
            data-testid="ads-save"
            @click="saveSetup"
          />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
