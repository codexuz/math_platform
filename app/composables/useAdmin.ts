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

/** What the question editor sends. */
export interface QuestionInput { type: QuestionType, content: QuestionContent, answer: AnswerKey, difficulty: number, points: number }
/** A question as its editor loads it. */
export interface LoadedQuestion extends QuestionInput {
  id: number
  answers: number
  reports: { reason: ReportReason, note: string | null, createdAt: string }[]
}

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

/** An ad as the admin form edits it (dates as local "YYYY-MM-DDTHH:mm" strings). */
type AdFormText = { title: string, body: string, cta: string }
export interface AdForm {
  name: string
  kind: AdKind
  format: AdFormat
  placements: AdPlacement[]
  status: 'active' | 'paused'
  /** The words in each language; Uzbek is what the others fall back to. */
  text: Record<'uz' | 'ru' | 'en', AdFormText>
  url: string
  countdownSec: number
  repeat: AdRepeat
  imageUrl: string | null
  imageWideUrl: string | null
  advertiser: string
  weight: number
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
  const text = (v: unknown): AdFormText => {
    const o = (v ?? {}) as Partial<AdFormText>
    return { title: o.title ?? '', body: o.body ?? '', cta: o.cta ?? '' }
  }
  const texts = a.texts as AdTexts | null
  return {
    name: String(a.name ?? ''),
    kind: a.kind === 'news' ? 'news' : 'ad',
    format: (a.format as AdFormat) ?? 'native',
    // Placements that no longer exist are left out.
    placements: ((a.placements as string[]) ?? []).filter(isAdPlacement),
    status: a.status === 'active' ? 'active' : 'paused',
    text: { uz: text(a), ru: text(texts?.ru), en: text(texts?.en) },
    url: String(a.url ?? ''),
    countdownSec: Number(a.countdownSec ?? 5),
    repeat: (a.repeat as AdRepeat) ?? 'always',
    imageUrl: (a.imageUrl as string | null) ?? null,
    imageWideUrl: (a.imageWideUrl as string | null) ?? null,
    advertiser: String(a.advertiser ?? ''),
    weight: Number(a.weight ?? 1),
    startsAt: localInput(a.startsAt),
    endsAt: localInput(a.endsAt),
    maxViews: a.maxViews == null ? null : Number(a.maxViews)
  }
}

/** Form values as the API takes them. */
export function formToAd({ text, ...f }: AdForm) {
  const other = (t: AdFormText) => t.title || t.body || t.cta ? t : undefined
  return {
    ...f,
    title: text.uz.title || null,
    body: text.uz.body || null,
    cta: text.uz.cta || null,
    texts: { ru: other(text.ru), en: other(text.en) },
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
  lessons: 'Exercises and games finished today',
  perfect: 'Of them, with 90% or more right',
  combo: 'Right answers in a row (best today)',
  minutes: 'Minutes practised today'
}

/** What each achievement kind counts, for the admin Rewards page. */
export const BADGE_METRIC_LABELS: Record<BadgeKey, string> = {
  streak: 'Best streak, in days',
  xp: 'Total XP',
  perfect: 'Exercises done with no mistakes',
  lessons: 'Lessons finished',
  tests: 'Tests finished'
}

/** For `useFetch` in editors: the server's copy while the page starts up, and a fresh one on every later visit. */
export const freshData = (key: string, nuxt: { isHydrating?: boolean, payload: { data: Record<string, unknown> } }) => (nuxt.isHydrating ? nuxt.payload.data[key] as undefined : undefined)

/** What a learner says is wrong with a question. */
export const REPORT_LABEL: Record<ReportReason, string> = { wrong_answer: 'The answer is wrong', unclear: 'The question is unclear', typo: 'A typo or mistake in the text', no_picture: 'The picture is missing or wrong', other: 'Something else' }
