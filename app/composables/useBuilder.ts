/**
 * The course builder's shared state: the course as it stands, what is open in the editor, the
 * language its texts are edited in, and saving. Editors save by themselves (`useAutosave`), so
 * there is no Save button to forget; the header shows whether everything is stored.
 */
import type { InjectionKey } from 'vue'

export interface BuilderCourse { id: number, slug: string, subject: CourseSubject, title: Localized, description: Localized | null, coverUrl: string | null, exams: string[], premium: boolean, status: 'draft' | 'published' }
export interface BuilderLevel { id: number, title: Localized, grade: number | null }
export interface BuilderUnit { id: number, levelId: number, title: Localized, emoji: string, chestCoins: number }
export interface BuilderStep extends StepContent { id: number, unitId: number, title: Localized, status: 'draft' | 'published', premium: boolean, minutes: number, icon: StepIcon }
export interface BuilderData { ai: boolean, job: { id: number, steps: number[] } | null, course: BuilderCourse, levels: BuilderLevel[], units: BuilderUnit[], steps: BuilderStep[] }
export type Selection = { type: 'course' | 'level' | 'unit' | 'step', id: number }

interface Job { status: 'queued' | 'active' | 'done' | 'failed', progress: number, error: string | null, result: { done?: number[], failed?: { id: number, reason: string }[], questions?: number } | null }

function makeBuilder(id: number, data: Ref<BuilderData>) {
  const route = useRoute()
  const { ok, fail } = useAdminToast()
  const lang = useState<Lang3>('builder-lang', () => 'uz')

  // ---------- What is open: kept in the address, so a reload or a shared link lands there ----------
  const selection = computed<Selection | null>(() => {
    for (const type of ['step', 'unit', 'level', 'course'] as const) {
      const n = Number(route.query[type])
      if (n) return { type, id: n }
    }
    return null
  })
  const step = computed(() => (selection.value?.type === 'step' ? data.value.steps.find(s => s.id === selection.value!.id) : undefined))
  const unit = computed(() => (selection.value?.type === 'unit' ? data.value.units.find(u => u.id === selection.value!.id) : undefined))
  const level = computed(() => (selection.value?.type === 'level' ? data.value.levels.find(l => l.id === selection.value!.id) : undefined))
  // The level whose units the outline lists: the one of what is open, else the last one looked at.
  const seen = ref(0)
  const levelId = computed(() => {
    const u = unit.value ?? data.value.units.find(x => x.id === step.value?.unitId)
    const wanted = level.value?.id ?? u?.levelId ?? seen.value
    return data.value.levels.some(l => l.id === wanted) ? wanted : data.value.levels[0]?.id ?? 0
  })
  watch(levelId, (v) => { seen.value = v }, { immediate: true })

  /** Titles show in the language being edited, or in Uzbek until they are translated. */
  const name = (t: Localized | null | undefined) => t?.[lang.value] || t?.uz || ''
  const stepsOf = (unitId: number) => data.value.steps.filter(s => s.unitId === unitId)
  const gapOf = (s: BuilderStep) => stepGap(s, stepsOf(s.unitId))

  // ---------- Saving ----------
  const pending = ref(0)
  const dirty = ref(0)
  const error = ref<string | null>(null)
  const flushers = new Set<() => Promise<void>>()
  const flush = () => Promise.all([...flushers].map(f => f())).then(() => {})
  /** Runs a change on the server; the header shows it, and a failure says why. */
  async function track<T>(run: () => Promise<T>): Promise<T> {
    pending.value++
    try {
      const out = await run()
      error.value = null
      return out
    } catch (e) {
      const err = e as { data?: { statusMessage?: string } }
      error.value = err?.data?.statusMessage || 'No answer from the server.'
      throw e
    } finally {
      pending.value--
    }
  }
  /** As `track`, for a button: a failure becomes a message and undefined. */
  async function act<T>(run: () => Promise<T>): Promise<T | undefined> {
    try {
      return await track(run)
    } catch (e) {
      fail(e)
      error.value = null
    }
  }
  async function refresh() {
    data.value = await $fetch<BuilderData>(`/api/admin/courses/${id}`)
  }
  async function go(to: Selection | null) {
    await flush()
    await navigateTo({ query: to ? { [to.type]: to.id } : {} })
  }

  // ---------- Changing the outline ----------
  const saveOrder = () => act(async () => {
    const { levels, units, steps } = data.value
    await $fetch(`/api/admin/courses/${id}/order`, { method: 'PUT', body: { levels: levels.map(l => ({ id: l.id, units: units.filter(u => u.levelId === l.id).map(u => ({ id: u.id, steps: steps.filter(s => s.unitId === u.id).map(s => s.id) })) })) } })
    return true
  }).then(async (saved) => { if (!saved) await refresh() })
  /** Puts a step into a unit, before another step or at its end. */
  function moveStep(stepId: number, unitId: number, before: number | null) {
    if (stepId === before) return
    data.value.steps = placeIn(data.value.steps, stepId, before, { unitId })
    return saveOrder()
  }
  function moveUnit(unitId: number, toLevel: number, before: number | null) {
    if (unitId === before) return
    data.value.units = placeIn(data.value.units, unitId, before, { levelId: toLevel })
    return saveOrder()
  }
  function moveLevel(lid: number, before: number | null) {
    data.value.levels = placeIn(data.value.levels, lid, before, {})
    return saveOrder()
  }

  async function add(type: 'level' | 'unit' | 'step', body: Record<string, unknown> = {}) {
    await flush()
    const path = { level: 'levels', unit: 'units', step: 'lessons' }[type]
    const row = await act(() => $fetch<{ id: number }>(`/api/admin/courses/${id}/${path}`, { method: 'POST', body }))
    if (!row) return
    await refresh()
    await go({ type, id: row.id })
  }
  async function copy(stepId: number) {
    await flush()
    const row = await act(() => $fetch<{ id: number }>(`/api/admin/lessons/${stepId}/copy`, { method: 'POST' }))
    if (!row) return
    await refresh()
    await go({ type: 'step', id: row.id })
  }

  // Deleting asks first and says what goes with it.
  const deleting = ref<Selection | null>(null)
  async function remove() {
    const d = deleting.value
    if (!d) return
    await flush()
    const count = d.type === 'unit' ? stepsOf(d.id).length : d.type === 'level' ? data.value.units.filter(u => u.levelId === d.id).reduce((n, u) => n + stepsOf(u.id).length, 0) : 0
    const path = { course: 'courses', level: 'levels', unit: 'units', step: 'lessons' }[d.type]
    const gone = await act(() => $fetch(`/api/admin/${path}/${d.id}`, { method: 'DELETE', query: d.type === 'unit' || d.type === 'level' ? { steps: count } : {} }))
    deleting.value = null
    if (!gone) return refresh()
    if (d.type === 'course') return navigateTo('/admin/courses')
    // Close the editor before the row goes, so it does not save into something deleted.
    if (selection.value) await navigateTo({ query: {} })
    await refresh()
  }

  // ---------- AI at work ----------
  const job = ref<{ id: number, steps: number[], progress: number } | null>(null)
  const writing = (stepId: number) => !!job.value?.steps.includes(stepId)
  let timer: ReturnType<typeof setTimeout> | undefined
  async function poll() {
    const j = job.value
    if (!j) return
    try {
      const now = await $fetch<Job>(`/api/admin/jobs/${j.id}`)
      if (now.status === 'done' || now.status === 'failed') {
        job.value = null
        await refresh()
        const n = now.result?.done?.length ?? 0
        const bad = now.result?.failed ?? []
        if (now.status === 'failed') fail({ data: { statusMessage: now.error ?? undefined } })
        else ok(`${n} ${n === 1 ? 'step is' : 'steps are'} written. Read ${n === 1 ? 'it' : 'them'}, then publish.`)
        if (bad.length) fail({ data: { statusMessage: `${bad.length} could not be written: ${bad.map(b => name(data.value.steps.find(s => s.id === b.id)?.title)).join(', ')}. ${bad[0]!.reason}` } })
        return
      }
      if (now.progress !== j.progress) {
        j.progress = now.progress
        await refresh()
      }
    } catch { /* asked again below */ }
    timer = setTimeout(poll, 2000)
  }
  function watchJob(jobId: number, steps: number[]) {
    clearTimeout(timer)
    job.value = { id: jobId, steps, progress: 0 }
    timer = setTimeout(poll, 1500)
  }
  onMounted(() => { if (data.value.job) watchJob(data.value.job.id, data.value.job.steps) })
  onBeforeUnmount(() => clearTimeout(timer))

  return { id, data, lang, selection, step, unit, level, levelId, name, stepsOf, gapOf, pending, dirty, error, flushers, flush, track, act, refresh, go, moveStep, moveUnit, moveLevel, add, copy, deleting, remove, job, writing, watchJob, ok, fail }
}
export type Builder = ReturnType<typeof makeBuilder>
const KEY: InjectionKey<Builder> = Symbol('builder')
export function createBuilder(id: number, data: Ref<BuilderData>) {
  const b = makeBuilder(id, data)
  provide(KEY, b)
  return b
}
export const useBuilder = () => inject(KEY)!

/**
 * Saves an editor's form shortly after the last change, and at once when the editor closes.
 * `payload` is what the server takes; nothing is sent while it is unchanged, or while it is null
 * (something needed is missing, such as a title).
 */
export function useAutosave(payload: () => object | null, send: (body: object) => Promise<unknown>) {
  const b = useBuilder()
  // Block ids arrive with the answer to a save; they alone are no reason to save again.
  const print = () => JSON.stringify(payload(), (k, v) => (k === 'id' ? undefined : v))
  let saved = print()
  let waiting = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let running: Promise<void> = Promise.resolve()
  const settle = () => {
    if (waiting) b.dirty.value--
    waiting = false
  }
  function flush() {
    clearTimeout(timer)
    running = running.then(async () => {
      const body = payload()
      const now = print()
      if (!body || now === saved) return settle()
      try {
        await b.track(() => send(body))
        saved = now
        settle()
      } catch { /* the header says so; the next change or "Try again" sends it once more */ }
    })
    return running
  }
  watch(print, (now) => {
    clearTimeout(timer)
    if (now === saved) return
    if (!waiting) b.dirty.value++
    waiting = true
    timer = setTimeout(flush, 900)
  })
  b.flushers.add(flush)
  onBeforeUnmount(() => {
    flush()
    b.flushers.delete(flush)
  })
}
