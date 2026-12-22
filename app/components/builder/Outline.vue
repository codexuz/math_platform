<script setup lang="ts">
/**
 * The course at a glance: its levels, then the open level's units with their lessons, reviews,
 * tests and the chest, in the order learners walk them. Rows are dragged to a new place, or moved
 * with their menu (which is also the way by keyboard and on a phone).
 */
import type { DropdownMenuItem } from '@nuxt/ui'

const b = useBuilder()
const units = computed(() => b.data.value.units.filter(u => u.levelId === b.levelId.value))
const closed = ref(new Set<number>())
const toggle = (id: number) => (closed.value.has(id) ? closed.value.delete(id) : closed.value.add(id))
const isOpen = (type: Selection['type'], id: number) => b.selection.value?.type === type && b.selection.value.id === id

const TONES: Record<StepKind, string> = { lesson: 'bg-primary/10 text-primary', review: 'bg-warning/15 text-orange-700 dark:text-orange-300', test: 'bg-info/10 text-info' }
const KINDS = [
  { kind: 'lesson' as const, icon: 'i-lucide-book-open', hint: 'A lecture and exercises' },
  { kind: 'review' as const, icon: 'i-lucide-trophy', hint: 'Repeats the unit' },
  { kind: 'test' as const, icon: 'i-lucide-clipboard-check', hint: 'Timed questions' }
]

/** What a step holds, in a few words. */
function inside(s: BuilderStep) {
  if (s.kind === 'review') return 'Repeats the unit'
  if (s.kind === 'test') return s.tests ? `${s.tests} question${s.tests === 1 ? '' : 's'}, ${s.minutes} min` : 'No questions yet'
  const parts = [s.videos + s.notes ? 'lecture' : '', s.activities ? `${s.activities} game${s.activities === 1 ? '' : 's'}` : '', s.problems ? `${s.problems} problem${s.problems === 1 ? '' : 's'}` : ''].filter(Boolean)
  return parts.length ? parts.join(', ').replace(/^./, c => c.toUpperCase()) : 'Empty'
}

// ---------- Dragging ----------
const drag = ref<{ type: 'step' | 'unit', id: number } | null>(null)
/** Where the dragged row would land: before a row, or at the end of a unit or the level. */
const over = ref('')
function start(e: DragEvent, type: 'step' | 'unit', id: number) {
  drag.value = { type, id }
  e.dataTransfer!.effectAllowed = 'move'
  e.dataTransfer!.setData('text/plain', String(id))
}
function hover(e: DragEvent, type: 'step' | 'unit', key: string) {
  if (drag.value?.type !== type) return
  e.preventDefault()
  e.stopPropagation()
  over.value = key
}
function end() {
  drag.value = null
  over.value = ''
}
function dropStep(e: DragEvent, unitId: number, before: number | null) {
  if (drag.value?.type !== 'step') return
  e.preventDefault()
  e.stopPropagation()
  b.moveStep(drag.value.id, unitId, before)
  end()
}
function dropUnit(e: DragEvent, levelId: number, before: number | null) {
  if (drag.value?.type !== 'unit') return
  e.preventDefault()
  b.moveUnit(drag.value.id, levelId, before)
  end()
}

// ---------- Menus ----------
function stepMenu(s: BuilderStep): DropdownMenuItem[][] {
  const mates = b.stepsOf(s.unitId)
  const up = neighbour(mates, s.id, -1)
  const down = neighbour(mates, s.id, 1)
  return [
    [
      { label: 'Move up', icon: 'i-lucide-arrow-up', disabled: up === undefined, onSelect: () => { b.moveStep(s.id, s.unitId, up!) } },
      { label: 'Move down', icon: 'i-lucide-arrow-down', disabled: down === undefined, onSelect: () => { b.moveStep(s.id, s.unitId, down!) } },
      ...(b.data.value.units.length > 1 ? [{ label: 'Move to unit', icon: 'i-lucide-corner-down-right', children: b.data.value.units.filter(u => u.id !== s.unitId).map(u => ({ label: `${u.emoji} ${b.name(u.title)}`, onSelect: () => { b.moveStep(s.id, u.id, null) } })) }] : [])
    ],
    [{ label: 'Duplicate', icon: 'i-lucide-copy', onSelect: () => { b.copy(s.id) } }],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => { b.deleting.value = { type: 'step', id: s.id } } }]
  ]
}
function unitMenu(u: BuilderUnit): DropdownMenuItem[][] {
  const up = neighbour(units.value, u.id, -1)
  const down = neighbour(units.value, u.id, 1)
  const levels = b.data.value.levels.filter(l => l.id !== u.levelId)
  return [
    [{ label: 'Edit unit', icon: 'i-lucide-pencil', onSelect: () => { b.go({ type: 'unit', id: u.id }) } }],
    [
      { label: 'Move up', icon: 'i-lucide-arrow-up', disabled: up === undefined, onSelect: () => { b.moveUnit(u.id, u.levelId, up!) } },
      { label: 'Move down', icon: 'i-lucide-arrow-down', disabled: down === undefined, onSelect: () => { b.moveUnit(u.id, u.levelId, down!) } },
      ...(levels.length ? [{ label: 'Move to level', icon: 'i-lucide-corner-down-right', children: levels.map(l => ({ label: b.name(l.title), onSelect: () => { b.moveUnit(u.id, l.id, null) } })) }] : [])
    ],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => { b.deleting.value = { type: 'unit', id: u.id } } }]
  ]
}
</script>

<template>
  <nav
    aria-label="Course outline"
    class="space-y-5"
    data-testid="outline"
  >
    <!-- Levels -->
    <section>
      <h2 class="mb-2 text-sm font-semibold text-highlighted">
        Levels
      </h2>
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="l in b.data.value.levels"
          :key="l.id"
          type="button"
          class="flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary"
          :class="[l.id === b.levelId.value ? 'border-primary bg-primary text-inverted' : 'border-default bg-default text-toned hover:border-primary/50', drag?.type === 'unit' && over === `level-${l.id}` ? 'ring-2 ring-primary ring-offset-2' : '']"
          :aria-pressed="l.id === b.levelId.value"
          :data-testid="`level-${l.id}`"
          @click="b.go({ type: 'level', id: l.id })"
          @dragover="hover($event, 'unit', `level-${l.id}`)"
          @drop="dropUnit($event, l.id, null)"
        >
          {{ b.name(l.title) }}
          <UIcon
            v-if="l.id === b.levelId.value"
            name="i-lucide-pencil"
            class="size-3.5 opacity-80"
          />
        </button>
        <UButton
          icon="i-lucide-plus"
          label="Level"
          color="neutral"
          variant="ghost"
          size="sm"
          data-testid="add-level"
          @click="b.add('level')"
        />
      </div>
    </section>

    <!-- Units -->
    <section
      v-for="u in units"
      :key="u.id"
      class="rounded-2xl border bg-default"
      :class="[drag?.type === 'unit' && over === `unit-${u.id}` ? 'border-primary ring-2 ring-primary/40' : 'border-default', drag?.type === 'unit' && drag.id === u.id ? 'opacity-50' : '']"
      :data-testid="`unit-${u.id}`"
      @dragover="hover($event, 'unit', `unit-${u.id}`)"
      @drop="dropUnit($event, u.levelId, u.id)"
    >
      <header
        class="group flex items-center gap-1 rounded-t-2xl p-2 ps-1"
        :class="[isOpen('unit', u.id) ? 'bg-primary/10' : '', closed.has(u.id) ? 'rounded-b-2xl' : 'border-b border-default']"
      >
        <span
          draggable="true"
          class="hidden cursor-grab px-1 text-dimmed group-hover:text-muted active:cursor-grabbing lg:block"
          title="Drag to move the unit"
          @dragstart="start($event, 'unit', u.id)"
          @dragend="end"
        ><UIcon
          name="i-lucide-grip-vertical"
          class="block size-4"
        /></span>
        <button
          type="button"
          class="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 text-start focus-visible:outline-2 focus-visible:outline-primary"
          :aria-current="isOpen('unit', u.id) ? 'true' : undefined"
          @click="b.go({ type: 'unit', id: u.id })"
        >
          <span class="text-2xl leading-none">{{ u.emoji }}</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate font-semibold text-highlighted">{{ b.name(u.title) }}</span>
            <span class="block text-xs text-muted">{{ b.stepsOf(u.id).filter(s => s.status === 'published').length }} of {{ b.stepsOf(u.id).length }} published</span>
          </span>
        </button>
        <UDropdownMenu :items="unitMenu(u)">
          <UButton
            icon="i-lucide-ellipsis"
            color="neutral"
            variant="ghost"
            size="sm"
            :aria-label="`Actions for ${b.name(u.title)}`"
          />
        </UDropdownMenu>
        <UButton
          :icon="closed.has(u.id) ? 'i-lucide-chevron-right' : 'i-lucide-chevron-down'"
          color="neutral"
          variant="ghost"
          size="sm"
          :aria-expanded="!closed.has(u.id)"
          :aria-label="closed.has(u.id) ? 'Show lessons' : 'Hide lessons'"
          @click="toggle(u.id)"
        />
      </header>

      <div v-if="!closed.has(u.id)">
        <ul class="p-1.5">
          <li
            v-for="s in b.stepsOf(u.id)"
            :key="s.id"
            draggable="true"
            class="group relative flex items-center rounded-xl"
            :class="[isOpen('step', s.id) ? 'bg-primary/10' : 'hover:bg-elevated/70', drag?.type === 'step' && drag.id === s.id ? 'opacity-40' : '', drag?.type === 'step' && over === `step-${s.id}` ? 'before:absolute before:inset-x-2 before:-top-0.5 before:h-1 before:rounded-full before:bg-primary' : '']"
            @dragstart="start($event, 'step', s.id)"
            @dragend="end"
            @dragover="hover($event, 'step', `step-${s.id}`)"
            @drop="dropStep($event, u.id, s.id)"
          >
            <button
              type="button"
              class="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 text-start focus-visible:outline-2 focus-visible:outline-primary"
              :aria-current="isOpen('step', s.id) ? 'true' : undefined"
              :data-testid="`step-${s.id}`"
              @click="b.go({ type: 'step', id: s.id })"
            >
              <span
                class="grid size-8 shrink-0 place-items-center rounded-lg"
                :class="TONES[s.kind]"
              ><UIcon
                :name="STEP_ICONS[s.icon]"
                class="size-4.5"
              /></span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium text-highlighted">{{ b.name(s.title) }}</span>
                <span
                  class="block truncate text-xs"
                  :class="b.gapOf(s) && !b.writing(s.id) ? 'text-orange-700 dark:text-orange-300' : 'text-muted'"
                >{{ b.writing(s.id) ? 'AI is writing…' : inside(s) }}</span>
              </span>
              <UIcon
                v-if="b.writing(s.id)"
                name="i-lucide-loader-circle"
                class="size-4 animate-spin text-primary"
              />
              <span
                v-else
                class="flex items-center gap-1.5 text-xs font-medium"
                :class="s.status === 'published' ? 'text-success' : 'text-muted'"
              ><span
                class="size-2 rounded-full"
                :class="s.status === 'published' ? 'bg-success' : 'border-2 border-current'"
              />{{ s.status === 'published' ? 'Live' : 'Draft' }}</span>
            </button>
            <UDropdownMenu :items="stepMenu(s)">
              <UButton
                icon="i-lucide-ellipsis"
                color="neutral"
                variant="ghost"
                size="sm"
                :aria-label="`Actions for ${b.name(s.title)}`"
              />
            </UDropdownMenu>
          </li>
        </ul>
        <!-- The end of the unit: a place to drop a step, the chest, and what can be added. -->
        <div
          class="px-1.5 pb-1.5"
          @dragover="hover($event, 'step', `end-${u.id}`)"
          @drop="dropStep($event, u.id, null)"
        >
          <button
            type="button"
            class="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2 text-start text-sm hover:bg-elevated/70 focus-visible:outline-2 focus-visible:outline-primary"
            :class="drag?.type === 'step' && over === `end-${u.id}` ? 'border-t-4 border-primary' : ''"
            :data-testid="`chest-${u.id}`"
            @click="b.go({ type: 'unit', id: u.id })"
          >
            <PathChest
              state="ready"
              :size="32"
            />
            <span class="flex-1 font-medium text-highlighted">Chest</span>
            <span class="text-xs text-muted">{{ u.chestCoins }} coins</span>
          </button>
          <div class="mt-1 grid grid-cols-3 gap-1.5">
            <UButton
              v-for="k in KINDS"
              :key="k.kind"
              icon="i-lucide-plus"
              :label="STEP_NAMES[k.kind]"
              :title="k.hint"
              color="neutral"
              variant="soft"
              size="sm"
              class="justify-center"
              :data-testid="`add-${k.kind}-${u.id}`"
              @click="b.add('step', { unitId: u.id, kind: k.kind })"
            />
          </div>
        </div>
      </div>
    </section>

    <p
      v-if="!units.length"
      class="rounded-2xl border border-dashed border-accented p-5 text-center text-sm text-muted"
    >
      This level has no units yet. Add one, or let AI plan the level.
    </p>
    <UButton
      icon="i-lucide-plus"
      label="Add a unit"
      color="neutral"
      variant="outline"
      block
      size="lg"
      data-testid="add-unit"
      @click="b.add('unit', { levelId: b.levelId.value })"
    />
  </nav>
</template>
