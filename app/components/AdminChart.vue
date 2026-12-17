<script setup lang="ts">
/**
 * A small daily chart for the admin: columns for one series, or lines for one or two series measured
 * in the same unit. Hovering (or the arrow keys) shows the day's values; "Table" shows the numbers.
 */
import { useElementSize } from '@vueuse/core'

interface Series { key: string, label: string }
const props = withDefaults(defineProps<{
  rows: object[]
  series: Series[]
  kind?: 'bar' | 'line'
  /** The key of the x value (a YYYY-MM-DD day). */
  x?: string
  height?: number
  format?: (n: number) => string
}>(), { kind: 'bar', x: 'day', height: 180, format: undefined })

const fmt = (n: number) => props.format ? props.format(n) : new Intl.NumberFormat('en-GB').format(n)
const compact = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 })
const tick = (n: number) => n >= 10_000 ? compact.format(n) : new Intl.NumberFormat('en-GB').format(n)
const dayFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const dayLabel = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? dayFmt.format(new Date(`${v}T00:00:00Z`)) : String(v)

const box = ref<HTMLElement>()
const { width } = useElementSize(box)
const showTable = ref(false)
const hover = ref<number | null>(null)

const pad = { top: 12, right: 12, bottom: 24, left: 40 }
const w = computed(() => Math.max(240, width.value || 600))
const plotW = computed(() => w.value - pad.left - pad.right)
const plotH = computed(() => props.height - pad.top - pad.bottom)
const n = computed(() => props.rows.length)
const cell = (i: number, key: string) => (props.rows[i] as Record<string, unknown> | undefined)?.[key]
const value = (i: number, key: string) => Number(cell(i, key) ?? 0)

/** Round tick steps: 1, 2 or 5 × 10^k, about four ticks. */
const ticks = computed(() => {
  let max = 0
  for (let i = 0; i < n.value; i++) for (const s of props.series) max = Math.max(max, value(i, s.key))
  if (max <= 0) return [0, 1]
  const raw = max / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  // Counts only: never a step below 1.
  const step = Math.max(1, [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw) ?? raw)
  const out: number[] = []
  for (let t = 0; t <= max + step * 0.001; t += step) out.push(Math.round(t * 1e6) / 1e6)
  if ((out.at(-1) ?? 0) < max) out.push((out.at(-1) ?? 0) + step)
  return out
})
const top = computed(() => ticks.value.at(-1) || 1)
const y = (v: number) => pad.top + plotH.value - (v / top.value) * plotH.value
const band = computed(() => plotW.value / Math.max(1, n.value))
const cx = (i: number) => pad.left + band.value * (i + 0.5)
const barW = computed(() => Math.max(2, Math.min(24, band.value - 2)))

/** A column with a 4px rounded top and a square foot on the baseline. */
function barPath(i: number, key: string) {
  const v = value(i, key)
  if (v <= 0) return ''
  const x0 = cx(i) - barW.value / 2
  const y0 = y(v)
  const base = y(0)
  const r = Math.min(4, barW.value / 2, base - y0)
  return `M${x0},${base}V${y0 + r}Q${x0},${y0} ${x0 + r},${y0}H${x0 + barW.value - r}Q${x0 + barW.value},${y0} ${x0 + barW.value},${y0 + r}V${base}Z`
}
const linePath = (key: string) => props.rows.map((_, i) => `${i ? 'L' : 'M'}${cx(i)},${y(value(i, key))}`).join('')
const areaPath = (key: string) => n.value ? `${linePath(key)}L${cx(n.value - 1)},${y(0)}L${cx(0)},${y(0)}Z` : ''

/** Day labels along the bottom: first, middle and last (more when there is room). */
const xTicks = computed(() => {
  if (!n.value) return []
  const count = Math.min(n.value, Math.max(2, Math.floor(plotW.value / 90)))
  const idx = new Set<number>()
  for (let k = 0; k < count; k++) idx.add(Math.round(k * (n.value - 1) / Math.max(1, count - 1)))
  return [...idx].map(i => ({ i, label: dayLabel(cell(i, props.x)) }))
})

function pointer(e: PointerEvent) {
  const svg = e.currentTarget as SVGElement
  const r = svg.getBoundingClientRect()
  const px = (e.clientX - r.left) * (w.value / r.width) - pad.left
  hover.value = Math.max(0, Math.min(n.value - 1, Math.floor(px / band.value)))
}
function key(e: KeyboardEvent) {
  if (!n.value) return
  if (e.key === 'ArrowRight') hover.value = Math.min(n.value - 1, (hover.value ?? -1) + 1)
  else if (e.key === 'ArrowLeft') hover.value = Math.max(0, (hover.value ?? n.value) - 1)
  else return
  e.preventDefault()
}
const tipLeft = computed(() => hover.value === null ? 0 : (cx(hover.value) / w.value) * 100)
const total = (k: string) => props.rows.reduce((s, _, i) => s + value(i, k), 0)
const label = computed(() => `${props.series.map(s => `${s.label}: ${fmt(total(s.key))} in total`).join(', ')}. Use the arrow keys to read each day.`)
</script>

<template>
  <div class="admin-chart">
    <div class="mb-2 flex min-h-6 items-center gap-4 text-xs text-muted">
      <template v-if="series.length > 1">
        <span
          v-for="(s, si) in series"
          :key="s.key"
          class="inline-flex items-center gap-1.5"
        >
          <span
            class="inline-block h-0.5 w-3 rounded-full"
            :style="{ background: `var(--series-${si + 1})` }"
          />{{ s.label }}
        </span>
      </template>
      <UButton
        :label="showTable ? 'Chart' : 'Table'"
        :icon="showTable ? 'i-lucide-chart-column' : 'i-lucide-table'"
        size="xs"
        color="neutral"
        variant="ghost"
        class="ms-auto"
        @click="showTable = !showTable"
      />
    </div>
    <div
      v-show="!showTable"
      ref="box"
      class="relative"
    >
      <svg
        :viewBox="`0 0 ${w} ${height}`"
        :width="w"
        :height="height"
        class="block w-full touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        role="img"
        tabindex="0"
        :aria-label="label"
        @pointermove="pointer"
        @pointerleave="hover = null"
        @keydown="key"
        @blur="hover = null"
      >
        <g class="text-[10px]">
          <template
            v-for="t in ticks"
            :key="t"
          >
            <line
              :x1="pad.left"
              :x2="w - pad.right"
              :y1="y(t)"
              :y2="y(t)"
              class="stroke-(--grid)"
              stroke-width="1"
            />
            <text
              :x="pad.left - 6"
              :y="y(t) + 3"
              text-anchor="end"
              class="fill-(--ui-text-muted) tabular"
            >{{ tick(t) }}</text>
          </template>
          <text
            v-for="t in xTicks"
            :key="t.i"
            :x="cx(t.i)"
            :y="height - 6"
            :text-anchor="t.i === 0 && n > 1 ? 'start' : t.i === n - 1 && n > 1 ? 'end' : 'middle'"
            class="fill-(--ui-text-muted)"
          >{{ t.label }}</text>
        </g>
        <line
          v-if="hover !== null"
          :x1="cx(hover)"
          :x2="cx(hover)"
          :y1="pad.top"
          :y2="y(0)"
          class="stroke-(--ui-text-dimmed)"
          stroke-width="1"
        />
        <template v-if="kind === 'bar'">
          <path
            v-for="(_, i) in rows"
            :key="i"
            :d="barPath(i, series[0]!.key)"
            :style="{ fill: 'var(--series-1)', opacity: hover === null || hover === i ? 1 : 0.55 }"
          />
        </template>
        <template v-else>
          <path
            v-if="series.length === 1"
            :d="areaPath(series[0]!.key)"
            :style="{ fill: 'var(--series-1)', opacity: 0.1 }"
          />
          <path
            v-for="(s, si) in series"
            :key="s.key"
            :d="linePath(s.key)"
            fill="none"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
            :style="{ stroke: `var(--series-${si + 1})` }"
          />
          <template v-if="n">
            <circle
              v-for="(s, si) in series"
              :key="s.key"
              :cx="cx(hover ?? n - 1)"
              :cy="y(value(hover ?? n - 1, s.key))"
              r="4"
              stroke-width="2"
              class="stroke-(--surface)"
              :style="{ fill: `var(--series-${si + 1})` }"
            />
          </template>
        </template>
        <line
          :x1="pad.left"
          :x2="w - pad.right"
          :y1="y(0)"
          :y2="y(0)"
          class="stroke-(--ui-border-accented)"
          stroke-width="1"
        />
      </svg>
      <div
        v-if="hover !== null"
        class="pointer-events-none absolute top-0 z-10 min-w-28 rounded-md border border-default bg-default px-2.5 py-1.5 text-xs shadow-md"
        :style="{ left: `${tipLeft}%`, transform: `translateX(${tipLeft > 60 ? 'calc(-100% - 8px)' : '8px'})` }"
      >
        <p class="mb-1 text-muted">
          {{ dayLabel(cell(hover, x)) }}
        </p>
        <p
          v-for="(s, si) in series"
          :key="s.key"
          class="flex items-center gap-1.5"
        >
          <span
            class="inline-block h-0.5 w-3 rounded-full"
            :style="{ background: `var(--series-${si + 1})` }"
          />
          <strong class="text-highlighted tabular">{{ fmt(value(hover, s.key)) }}</strong>
          <span class="text-muted">{{ s.label }}</span>
        </p>
      </div>
    </div>
    <div
      v-if="showTable"
      class="max-h-64 overflow-auto rounded border border-default"
    >
      <table class="w-full text-sm">
        <thead class="sticky top-0 bg-elevated text-xs text-muted">
          <tr>
            <th class="px-3 py-1.5 text-start font-medium">
              Day
            </th>
            <th
              v-for="s in series"
              :key="s.key"
              class="px-3 py-1.5 text-end font-medium"
            >
              {{ s.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(_, i) in rows"
            :key="i"
            class="border-t border-default"
          >
            <td class="px-3 py-1">
              {{ dayLabel(cell(i, x)) }}
            </td>
            <td
              v-for="s in series"
              :key="s.key"
              class="px-3 py-1 text-end tabular"
            >
              {{ fmt(value(i, s.key)) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.admin-chart {
  --surface: var(--ui-bg);
  --grid: var(--ui-border);
  --series-1: #257de0;
  --series-2: #f47230;
}
:global(.dark) .admin-chart {
  --series-1: #338ced;
  --series-2: #e76624;
}
</style>
