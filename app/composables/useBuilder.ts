/**
 * What the course page, the lesson page and their windows share: the shapes the server sends,
 * windows that ask something and give the answer back, and following the AI while it writes.
 */
import BuilderConfirm from '~/components/builder/Confirm.vue'

export interface BuilderCourse { id: number, slug: string, subject: CourseSubject, emoji: string | null, title: Localized, description: Localized | null, coverUrl: string | null, premium: boolean, status: 'draft' | 'published' | 'archived', sequential: boolean, lessonCoins: number, completionCoins: number, position: number }
export interface BuilderLevel { id: number, title: Localized, grade: number | null }
export interface BuilderUnit { id: number, levelId: number, title: Localized, emoji: string, chestCoins: number, hidden: boolean }
export interface BuilderStep extends StepContent { id: number, unitId: number, title: Localized, status: 'draft' | 'published', premium: boolean, minutes: number | null, opensAt: string | null, dueAt: string | null, icon: StepIcon, /** Exercises learners do not get yet. */ unfinished: number, /** Open reports, and written work to check. */ reports: number, waiting: number }
export interface BuilderJob { id: number, steps: number[] }
export interface BuilderData { ai: boolean, job: BuilderJob | null, course: BuilderCourse, levels: BuilderLevel[], units: BuilderUnit[], steps: BuilderStep[], mocks: BuilderMock[] }
/** A mock test of a level, counted: how many learners finished it, and the mean of their best. */
export interface BuilderMock { id: number, levelId: number, title: Localized, status: 'draft' | 'published', premium: boolean, minutes: number, questions: number, learners: number, percent: number | null }
/** A mock test as its page loads it. */
export interface MockData {
  ai: boolean
  mock: Pick<BuilderMock, 'id' | 'levelId' | 'title' | 'status' | 'premium' | 'minutes'> & { summary: Localized | null, questionIds: number[] }
  course: { id: number, title: Localized, subject: CourseSubject, status: BuilderCourse['status'] }
  levels: { id: number, title: Localized }[]
  questions: Record<number, BuilderQuestion>
}

/** A question of a lesson as its page shows and tries it. */
export interface BuilderQuestion extends QuestionInput { id: number, stem: string }
/** An exercise of a lesson; `gap` says what it needs before learners get it. */
export interface BuilderExercise { id: number, form: ExerciseForm, title: Localized | null, /** What it is called when it has no name of its own. */ name: string, instructions: Localized | null, game: Activity | null, questionIds: number[], material: ExerciseMaterial | null, settings: ExerciseSettings, gap: string | null }
export interface LessonData {
  ai: boolean
  job: number | null
  lesson: { id: number, kind: StepKind, title: Localized, summary: Localized | null, status: 'draft' | 'published', premium: boolean, minutes: number | null, opensAt: string | null, dueAt: string | null, /** A test's questions, in order. */ questionIds: number[], testMinutes: number }
  course: { id: number, slug: string, title: Localized, subject: CourseSubject, status: 'draft' | 'published' | 'archived' }
  unit: { id: number, levelId: number, title: Localized }
  mates: BuilderStep[]
  exercises: BuilderExercise[]
  words: WordCard[]
  /** Open reports by question. */
  reports: Record<number, number>
  blocks: { id: number, data: BlockData }[]
  /** The blocks and exercises in the one order they stand in. */
  order: { kind: 'block' | 'exercise', id: number }[]
  shown: LessonBlockView[]
  media: Record<number, MediaItem>
  questions: Record<number, BuilderQuestion>
}

/** A word written or found for a list, before it is added. `known`: the list has it in this language. */
export interface DraftWord { key: string | null, known: boolean, word: Omit<Word, 'key'> }
export type ListWord = Word & { id: number, say: Say }
/** The shared words, with their recordings in one language. */
export const useWords = (lang: TaughtLang, immediate = true) => useFetch<ListWord[]>('/api/admin/words', { key: `builder-words-${lang}`, query: { lang }, default: () => [], immediate, lazy: true })

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export const STATUS_NAMES: Record<BuilderCourse['status'], string> = { draft: 'Draft', published: 'Published', archived: 'Archived' }

/** What a step holds, in a few words. */
export function stepInside(s: BuilderStep) {
  if (s.kind === 'review') return 'Repeats the unit'
  if (s.kind === 'test') return [plural(s.tests, 'question'), `${s.minutes} min`].join(', ')
  return [plural(s.videos + s.notes, 'block'), plural(s.exercises + s.unfinished, 'exercise'), ...(s.minutes ? [`${s.minutes} min`] : [])].join(', ')
}
const DAY = { day: 'numeric', month: 'short' } as const
/** A day and time as the admin reads it: "5 Jan, 18:00". */
export const shortTime = (iso: string) => new Date(iso).toLocaleString('en-GB', { ...DAY, hour: '2-digit', minute: '2-digit' })
/** When a step opens and is due: "opens 5 Jan, 09:00". */
export const stepDates = (s: { opensAt: string | null, dueAt: string | null }) => [...(s.opensAt ? [`${new Date(s.opensAt).getTime() > Date.now() ? 'opens' : 'opened'} ${shortTime(s.opensAt)}`] : []), ...(s.dueAt ? [`due ${shortTime(s.dueAt)}`] : [])]
/** An ISO time as a date-and-time field has it (the reader's own time zone), and back. */
export const toField = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}
export const fromField = (v: string) => (v ? new Date(v).toISOString() : null)

/** Asks before something that cannot be taken back; true when it was done. */
export function useConfirm() {
  const window = useOverlay().create(BuilderConfirm)
  return async (ask: { title: string, text: string, action: string, color?: 'error' | 'primary' | 'success', run: () => Promise<unknown> }) => !!(await window.open(ask).result)
}

interface Job { status: 'queued' | 'active' | 'done' | 'failed', progress: number, error: string | null, result: { done?: number[], failed?: { id: number, reason: string }[] } | null }

/** Follows the AI while it writes steps, and says how it went. `refresh` runs as steps get done. */
export function useWriting(refresh: () => Promise<unknown>) {
  const { ok, fail } = useAdminToast()
  const job = ref<BuilderJob & { progress: number } | null>(null)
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
        else ok(`${plural(n, 'lesson is', 'lessons are')} written. Read ${n === 1 ? 'it' : 'them'} before you show ${n === 1 ? 'it' : 'them'} to learners.`)
        if (bad.length) fail({ data: { statusMessage: `${plural(bad.length, 'lesson')} could not be written. ${bad[0]!.reason}` } })
        return
      }
      if (now.progress !== j.progress) {
        j.progress = now.progress
        await refresh()
      }
    } catch { /* asked again below */ }
    timer = setTimeout(poll, 2000)
  }
  function follow(j: BuilderJob | null) {
    clearTimeout(timer)
    job.value = j && { ...j, progress: 0 }
    if (j) timer = setTimeout(poll, 1500)
  }
  onBeforeUnmount(() => clearTimeout(timer))
  return { job, follow }
}
