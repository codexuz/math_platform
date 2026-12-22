/** Admin helpers: English labels for types and a toast for failed requests. */
export const TYPE_LABELS: Record<QuestionType, string> = {
  single: 'Single choice',
  multi: 'Several choices',
  true_false: 'True or false',
  blanks: 'Fill the blanks',
  text: 'Short answer',
  number: 'Number',
  expression: 'Expression',
  two_part: 'Two-part',
  matching: 'Matching',
  order: 'Put in order',
  essay: 'Writing'
}
export const TYPE_ICONS: Record<QuestionType, string> = { single: 'i-lucide-circle-dot', multi: 'i-lucide-square-check', true_false: 'i-lucide-thumbs-up', blanks: 'i-lucide-text-cursor-input', text: 'i-lucide-text-cursor', number: 'i-lucide-hash', expression: 'i-lucide-square-function', two_part: 'i-lucide-columns-2', matching: 'i-lucide-git-compare-arrows', order: 'i-lucide-list-ordered', essay: 'i-lucide-pen-line' }

export const SUBJECT_LABELS: Record<Subject, string> = { maths: 'maths', thinking: 'critical-thinking', english: 'English' }

/** A bank question as its editor loads it. */
export interface LoadedQuestion {
  id: number
  topicId: number
  type: QuestionType
  content: QuestionContent
  answer: AnswerKey
  difficulty: number
  exams: string[]
  source: string | null
  status: 'draft' | 'published'
  answers: number
  usedIn: { id: number, courseId: number, title: string }[]
  reports: { reason: ReportReason, note: string | null, createdAt: string }[]
}

export interface AdminTopic { id: number, parentId: number | null, slug: string, name: Localized, gradeFrom: number, gradeTo: number, position: number, questions: number, published: number }

export function useAdminToast() {
  const toast = useToast()
  return {
    ok: (title: string) => toast.add({ title, color: 'success', icon: 'i-lucide-check' }),
    fail: (e: unknown) => {
      const err = e as { data?: { statusMessage?: string, message?: string } }
      toast.add({ title: 'Could not save', description: err?.data?.statusMessage || err?.data?.message || 'Something went wrong.', color: 'error', icon: 'i-lucide-circle-alert' })
    }
  }
}

/** Runs a request; when it fails, says why and gives undefined. */
export function useTry() {
  const { fail } = useAdminToast()
  return async <T>(run: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await run()
    } catch (e) {
      fail(e)
    }
  }
}

/** Topics as select items: strands as group labels, topics under them. */
export function useTopicItems() {
  const { data, refresh } = useFetch<AdminTopic[]>('/api/admin/topics', { key: 'admin-topics', default: () => [] })
  const items = computed(() => {
    // Each course has a topic of its own for the questions written in its builder.
    const own = data.value.filter(t => t.slug.startsWith('course-'))
    const strands = data.value.filter(t => t.parentId === null && !own.includes(t))
    return [...(own.length ? [{ label: 'Courses', value: 0, type: 'label' as const }, ...own.map(t => ({ label: t.name.uz, value: t.id }))] : []), ...strands.flatMap(s => [
      { label: s.name.uz, value: -s.id, type: 'label' as const },
      ...data.value.filter(t => t.parentId === s.id).map(t => ({ label: t.name.uz, value: t.id }))
    ])]
  })
  return { topics: data, items, refresh }
}

/** An ad as the admin form edits it (dates as local "YYYY-MM-DDTHH:mm" strings). */
export interface AdForm {
  name: string
  format: AdFormat
  placements: AdPlacement[]
  status: 'active' | 'paused'
  title: string
  body: string
  cta: string
  url: string
  imageUrl: string | null
  imageWideUrl: string | null
  advertiser: string
  weight: number
  exams: PrepExam[]
  startsAt: string
  endsAt: string
  maxViews: number | null
}

const localInput = (iso: unknown) => {
  if (typeof iso !== 'string' || !iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

/** A stored ad as form values. */
export function adToForm(a: Record<string, unknown>): AdForm {
  return {
    name: String(a.name ?? ''),
    format: (a.format as AdFormat) ?? 'native',
    placements: (a.placements as AdPlacement[]) ?? [],
    status: a.status === 'active' ? 'active' : 'paused',
    title: String(a.title ?? ''),
    body: String(a.body ?? ''),
    cta: String(a.cta ?? ''),
    url: String(a.url ?? ''),
    imageUrl: (a.imageUrl as string | null) ?? null,
    imageWideUrl: (a.imageWideUrl as string | null) ?? null,
    advertiser: String(a.advertiser ?? ''),
    weight: Number(a.weight ?? 1),
    exams: (a.exams as PrepExam[]) ?? [],
    startsAt: localInput(a.startsAt),
    endsAt: localInput(a.endsAt),
    maxViews: a.maxViews == null ? null : Number(a.maxViews)
  }
}

/** Form values as the API takes them. */
export function formToAd(f: AdForm) {
  return {
    ...f,
    title: f.title || null,
    body: f.body || null,
    cta: f.cta || null,
    advertiser: f.advertiser || null,
    imageWideUrl: f.format === 'display' ? f.imageWideUrl : null,
    startsAt: f.startsAt ? new Date(f.startsAt).toISOString() : null,
    endsAt: f.endsAt ? new Date(f.endsAt).toISOString() : null,
    maxViews: f.maxViews || null
  }
}

/** A stored ad as the API takes it back (to change one field, such as its status). */
export const pickAd = (a: Record<string, unknown>) => formToAd(adToForm(a))

/** What each daily-task kind measures, for the admin Rewards page. */
export const QUEST_METRIC_LABELS: Record<QuestKey, string> = {
  xp: 'XP earned today',
  correct: 'Right answers today',
  lessons: 'Practice sessions finished today',
  perfect: 'Sessions finished with 90%+ today',
  combo: 'Right answers in a row (best today)',
  minutes: 'Minutes practised today'
}

/** What each achievement kind counts, for the admin Rewards page. */
export const BADGE_METRIC_LABELS: Record<BadgeKey, string> = {
  streak: 'Best streak, in days',
  xp: 'Total XP',
  perfect: 'Practice sessions with no mistakes',
  topics: 'Topics practised',
  tests: 'Tests finished',
  contests: 'Contests played'
}

/** For `useFetch` in editors: the server's copy while the page starts up, and a fresh one on every later visit. */
export const freshData = (key: string, nuxt: { isHydrating?: boolean, payload: { data: Record<string, unknown> } }) => (nuxt.isHydrating ? nuxt.payload.data[key] as undefined : undefined)

/** What a learner says is wrong with a question. */
export const REPORT_LABEL: Record<ReportReason, string> = { wrong_answer: 'The answer is wrong', unclear: 'The question is unclear', typo: 'A typo or mistake in the text', no_picture: 'The picture is missing or wrong', other: 'Something else' }
