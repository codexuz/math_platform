/**
 * What the course page, the lesson page and their windows share: the shapes the server sends,
 * windows that ask something and give the answer back, and following the AI while it writes.
 */
import BuilderConfirm from '~/components/builder/Confirm.vue'

export interface BuilderCourse { id: number, slug: string, subject: CourseSubject, emoji: string | null, title: Localized, description: Localized | null, coverUrl: string | null, exams: string[], premium: boolean, status: 'draft' | 'published', position: number }
export interface BuilderLevel { id: number, title: Localized, grade: number | null }
export interface BuilderUnit { id: number, levelId: number, title: Localized, emoji: string, chestCoins: number }
export interface BuilderStep extends StepContent { id: number, unitId: number, title: Localized, status: 'draft' | 'published', premium: boolean, minutes: number, icon: StepIcon }
export interface BuilderJob { id: number, steps: number[] }
export interface BuilderData { ai: boolean, job: BuilderJob | null, course: BuilderCourse, levels: BuilderLevel[], units: BuilderUnit[], steps: BuilderStep[] }

/** A question of a lesson as its page shows and tries it. */
export interface BuilderQuestion { id: number, topicId: number, status: 'draft' | 'published', type: QuestionType, content: QuestionContent, answer: AnswerKey, difficulty: number, stem: string }
export interface LessonData {
  ai: boolean
  job: number | null
  lesson: { id: number, kind: StepKind, title: Localized, summary: Localized | null, status: 'draft' | 'published', premium: boolean, questionIds: number[], testQuestionIds: number[], testMinutes: number }
  course: { id: number, slug: string, title: Localized, subject: CourseSubject, status: 'draft' | 'published' }
  unit: { id: number, levelId: number, title: Localized }
  mates: BuilderStep[]
  activities: Activity[]
  blocks: { id: number, data: BlockData }[]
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

/** What a step holds, in a few words. */
export function stepInside(s: BuilderStep) {
  if (s.kind === 'review') return 'Repeats the unit'
  if (s.kind === 'test') return `${plural(s.tests, 'question')}, ${s.minutes} min`
  return [plural(s.videos + s.notes, 'block'), plural(s.activities, 'game'), plural(s.problems, 'question')].join(', ')
}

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
