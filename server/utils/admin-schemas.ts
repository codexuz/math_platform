import { z } from 'zod'
import { QUESTION_TYPES, type QuestionType } from '#shared/utils/bank'
import { isAdPlacement, isAdUrl, placementDef } from '#shared/utils/ads'
import { isStoryLink, STORY_MAX_SEC, STORY_MIN_SEC } from '#shared/utils/stories'
import { BADGE_COLORS, BADGE_KEYS, QUEST_KEYS } from '#shared/utils/game'
import { LESSON_PROBLEMS_MAX, VIDEO_SOURCES } from '#shared/utils/lessons'
import { COURSE_SUBJECTS, GAME_KINDS, MATHS_SKILLS, SKILL_GAMES, WORD_GAMES } from '#shared/utils/rounds'

/** A picture: inline SVG, or a path on this site (/media/…, /img/…). */
const Figure = z.string().max(200_000).refine(v => v.trimStart().startsWith('<svg') || /^\/(media|img)\/[\w./-]+$/.test(v), 'A figure is inline SVG or a /media/… path.')

const Text = z.object({
  stem: z.string().max(4000),
  options: z.array(z.string().max(500)).max(8).optional(),
  figure: Figure.optional(),
  passage: z.string().max(12000).optional(),
  passageTitle: z.string().max(200).optional(),
  audio: z.string().max(300).regex(/^\/media\/audio\/[\w/-]+$/, 'Audio is an uploaded /media/audio/… path.').optional(),
  keys: z.array(z.string().max(20)).max(30).optional(),
  cols: z.union([z.literal(1), z.literal(2)]).optional(),
  parts: z.array(z.object({ key: z.string().min(1).max(4), label: z.string().max(2000) })).max(6).optional(),
  left: z.array(z.string().max(1000)).max(8).optional(),
  right: z.array(z.string().max(500)).max(8).optional(),
  solution: z.string().max(8000).optional()
})

const Key: z.ZodType<AnswerKey> = z.lazy(() => z.union([
  z.object({ kind: z.literal('choice'), value: z.string().max(4) }),
  z.object({ kind: z.literal('choices'), value: z.array(z.string().max(4)).max(8) }),
  z.object({ kind: z.literal('number'), value: z.string().max(100), tolerance: z.number().min(0).max(1000).optional() }),
  z.object({ kind: z.literal('expression'), value: z.string().max(200) }),
  z.object({ kind: z.literal('order'), value: z.array(z.string().max(20)).max(10) }),
  z.object({ kind: z.literal('text'), value: z.string().max(200), alts: z.array(z.string().max(200)).max(10).optional() }),
  z.object({ kind: z.literal('parts'), value: z.record(z.string().max(4), Key) })
]))

export const QuestionBody = z.object({
  topicId: z.number().int().positive(),
  type: z.enum(QUESTION_TYPES as [QuestionType, ...QuestionType[]]),
  content: z.object({ uz: Text, ru: Text.optional(), en: Text.optional() }),
  answer: Key,
  difficulty: z.number().int().min(1).max(5),
  exams: z.array(z.string().max(10)).min(1).max(5).default(['ms']),
  source: z.string().max(200).nullable().optional(),
  status: z.enum(['draft', 'published'])
})

/** Checks the question's shape and answer; 400 with the problem otherwise. */
export function assertQuestion(q: z.infer<typeof QuestionBody>) {
  const problem = questionProblem(q.type, q.content, q.answer)
  if (problem) throw createError({ statusCode: 400, statusMessage: problem })
}

export const TopicBody = z.object({
  parentId: z.number().int().positive().nullable(),
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  name: z.object({ uz: z.string().trim().min(1).max(100), ru: z.string().max(100).optional(), en: z.string().max(100).optional() }),
  gradeFrom: z.number().int().min(1).max(12),
  gradeTo: z.number().int().min(1).max(12),
  position: z.number().int().min(0).max(1000)
})

export const TestBody = z.object({
  exam: z.string().max(10).default('ms'),
  title: z.string().trim().min(1).max(120),
  kind: z.enum(['mock', 'predicted']),
  /** Question per position; 0 marks an empty position (drafts only). */
  questionIds: z.array(z.number().int().min(0)).max(200),
  status: z.enum(['draft', 'published']),
  position: z.number().int().min(0).max(1000).default(0)
})

export const idParam = (v: string | undefined) => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw createError({ statusCode: 400, statusMessage: 'Bad id' })
  return n
}

/** Short rows for test builders: id, type, topic, difficulty, status and the Uzbek text. */
export async function questionSummaries(ids: number[]) {
  const qs = await questionsByIds(ids)
  const topics = await useDb().select({ id: schema.topics.id, name: schema.topics.name, subject: schema.topics.subject }).from(schema.topics)
  const byId = new Map(topics.map(t => [t.id, t]))
  return qs.map(q => ({ id: q.id, type: q.type, difficulty: q.difficulty, status: q.status, topic: byId.get(q.topicId)?.name.uz ?? '', subject: byId.get(q.topicId)?.subject ?? 'maths', stem: q.content.uz.stem }))
}

/** A test's questions exist and are of the type their template position asks for. */
export async function assertTest(body: { exam: string, questionIds: number[], status: string }) {
  const filled = body.questionIds.filter(Boolean)
  const qs = await questionsByIds(filled)
  if (qs.length !== filled.length || new Set(filled).size !== filled.length) {
    throw createError({ statusCode: 400, statusMessage: 'Every position needs a different, existing question.' })
  }
  if (body.status !== 'published') return
  const tpl = await getTemplate(body.exam)
  const len = templateLength(tpl.sections)
  if (filled.length !== body.questionIds.length || qs.length !== len) throw createError({ statusCode: 400, statusMessage: `A published test needs all ${len} questions.` })
  qs.forEach((q, i) => {
    const s = sectionAt(tpl.sections, i + 1)
    if (s && s.type !== q.type) throw createError({ statusCode: 400, statusMessage: `Question ${i + 1} must be ${s.type.replace('_', '-')}.` })
    if (q.status !== 'published') throw createError({ statusCode: 400, statusMessage: `Question ${i + 1} (#${q.id}) is a draft.` })
  })
}

const optText = (max: number) => z.string().trim().max(max).nullable().optional().transform(v => v || null)
const mediaUrl = z.string().trim().max(500).refine(v => /^(\/media\/|\/img\/|https:\/\/)/.test(v), 'Pick an uploaded picture').nullable().optional().transform(v => v || null)

/** A house ad as the admin saves it. What each format needs is checked in assertAd. */
export const AdBody = z.object({
  name: z.string().trim().min(1).max(120),
  format: z.enum(['display', 'native', 'text', 'anchor', 'interstitial']),
  placements: z.array(z.string().refine(isAdPlacement, 'Unknown placement')).max(10),
  status: z.enum(['active', 'paused']),
  title: optText(90),
  body: optText(300),
  cta: optText(30),
  url: z.string().trim().max(1000).refine(isAdUrl, 'The link must start with http:// or https://'),
  imageUrl: mediaUrl,
  imageWideUrl: mediaUrl,
  advertiser: optText(80),
  weight: z.number().int().min(1).max(100),
  exams: z.array(z.enum(['pm', 'ax', 'mu'])).max(3),
  startsAt: z.string().datetime({ offset: true }).nullable().optional().transform(v => v ? new Date(v) : null),
  endsAt: z.string().datetime({ offset: true }).nullable().optional().transform(v => v ? new Date(v) : null),
  maxViews: z.number().int().min(1).nullable().optional().transform(v => v ?? null)
})

export function assertAd(a: z.infer<typeof AdBody>) {
  const bad = (m: string) => { throw createError({ statusCode: 400, statusMessage: m }) }
  if (a.format === 'display' && !a.imageUrl && !a.imageWideUrl) bad('A display ad needs a picture.')
  if (a.format !== 'display' && !a.title) bad('This kind of ad needs a title.')
  if (a.format === 'interstitial' && !a.imageUrl) bad('A full-screen ad needs a picture.')
  for (const p of a.placements) {
    const def = placementDef(p)
    if (def && !def.formats.includes(a.format)) bad(`“${def.label}” cannot show ${a.format} ads.`)
  }
  if (a.startsAt && a.endsAt && a.endsAt <= a.startsAt) bad('The ad must end after it starts.')
}

const Loc = (max: number, required: boolean) => z.object({
  uz: required ? z.string().trim().min(1).max(max) : z.string().trim().max(max),
  ru: z.string().trim().max(max).optional(),
  en: z.string().trim().max(max).optional()
})
/** Empty translations are dropped; a text with no Uzbek is no text. */
const cleanLoc = (v: { uz: string, ru?: string, en?: string } | null | undefined) =>
  v?.uz ? { uz: v.uz, ...(v.ru ? { ru: v.ru } : {}), ...(v.en ? { en: v.en } : {}) } : null

const StorySlideBody = z.object({
  /** Kept for slides that already exist, so who saw them stays known. */
  id: z.number().int().positive().optional(),
  imageUrl: z.string().trim().max(500).refine(v => /^(\/media\/|\/img\/|https:\/\/)/.test(v), 'Pick an uploaded picture for every slide'),
  caption: Loc(220, false).nullable().optional().transform(cleanLoc),
  linkUrl: z.string().trim().max(1000).refine(v => !v || isStoryLink(v), 'A slide link is https://… or a page such as /app/mocks').nullable().optional().transform(v => v || null),
  linkLabel: Loc(30, false).nullable().optional().transform(cleanLoc),
  durationSec: z.number().int().min(STORY_MIN_SEC).max(STORY_MAX_SEC),
  background: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'A colour such as #1E90FF')
})

export const StoryBody = z.object({
  title: Loc(40, true),
  coverUrl: z.string().trim().max(500).refine(v => /^(\/media\/|\/img\/|https:\/\/)/.test(v), 'Pick a cover picture'),
  status: z.enum(['draft', 'published']),
  exams: z.array(z.enum(['pm', 'ax', 'mu'])).max(3),
  startsAt: z.string().datetime({ offset: true }).nullable().optional().transform(v => v ? new Date(v) : null),
  endsAt: z.string().datetime({ offset: true }).nullable().optional().transform(v => v ? new Date(v) : null),
  slides: z.array(StorySlideBody).max(20)
}).refine(s => s.status === 'draft' || s.slides.length > 0, 'A published story needs at least one slide')
  .refine(s => !s.startsAt || !s.endsAt || s.endsAt > s.startsAt, 'The story must end after it starts')

const LocalizedText = z.object({ uz: z.string().trim().min(1).max(160), ru: z.string().trim().max(160).optional(), en: z.string().trim().max(160).optional() })
const IconName = z.string().regex(/^i-lucide-[a-z0-9-]+$/).max(60)

/** A daily task as admins edit it. */
export const QuestDefBody = z.object({
  metric: z.enum(QUEST_KEYS),
  target: z.number().int().min(1).max(100_000),
  coins: z.number().int().min(0).max(10_000),
  icon: IconName,
  title: LocalizedText,
  daily: z.boolean(),
  active: z.boolean(),
  position: z.number().int().min(0).max(1000)
})

/** An achievement as admins edit it: 1 to 10 levels, each a higher step. */
export const AchievementDefBody = z.object({
  metric: z.enum(BADGE_KEYS),
  steps: z.array(z.number().int().min(1).max(1_000_000)).min(1).max(10)
    .refine(s => s.every((v, i) => i === 0 || v > s[i - 1]!), 'Each level needs a higher number than the one before.'),
  icon: IconName,
  color: z.enum(BADGE_COLORS),
  name: LocalizedText,
  hint: LocalizedText.nullable(),
  active: z.boolean(),
  position: z.number().int().min(0).max(1000)
})

const LocText = (max: number) => z.object({ uz: z.string().trim().min(1).max(max), ru: z.string().trim().max(max).optional(), en: z.string().trim().max(max).optional() })
const LocTextOpt = (max: number) => z.object({ uz: z.string().trim().max(max), ru: z.string().trim().max(max).optional(), en: z.string().trim().max(max).optional() })
  .nullable().optional().transform(v => (v && v.uz ? v : null))

export const CourseBody = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  subject: z.enum(COURSE_SUBJECTS),
  title: LocText(120),
  description: LocTextOpt(500),
  coverUrl: z.string().max(300).regex(/^\/media\/img\//).nullable().optional().transform(v => v || null),
  exams: z.array(z.enum(['pm', 'ax', 'mu'])).min(1).max(3),
  premium: z.boolean(),
  status: z.enum(['draft', 'published']),
  position: z.number().int().min(0).max(1000),
  /** The mock test of the Diagnostika tab. */
  diagnosticTestId: z.number().int().positive().nullable().optional().transform(v => v ?? null)
})

const Marker = z.object({ at: z.number().min(0).max(24 * 3600), label: z.string().trim().min(1).max(80), questionId: z.number().int().positive().nullable().optional() })

export const BlockBody = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('video'),
    source: z.enum(VIDEO_SOURCES),
    mediaId: z.number().int().positive().nullable().optional(),
    videoId: z.string().max(40).regex(/^[\w-]+$/).nullable().optional(),
    durationSec: z.number().min(0).max(24 * 3600).nullable().optional(),
    posterUrl: z.string().max(300).regex(/^\/media\/img\//).nullable().optional(),
    title: LocTextOpt(160),
    markers: z.array(Marker).max(200).default([])
  }).refine(v => (v.source === 'upload' ? !!v.mediaId : !!v.videoId), 'Each video needs an upload or a YouTube/Vimeo link.'),
  z.object({ kind: z.literal('text'), body: z.object({ uz: z.string().max(20_000), ru: z.string().max(20_000).optional(), en: z.string().max(20_000).optional() }) }),
  z.object({ kind: z.literal('file'), mediaId: z.number().int().positive(), title: LocTextOpt(160) })
])

export const UnitBody = z.object({
  title: LocText(80),
  emoji: z.string().trim().min(1).max(16),
  grade: z.number().int().min(1).max(11)
})

const Games = z.array(z.enum(GAME_KINDS)).min(1).max(GAME_KINDS.length).transform(v => [...new Set(v)])
/** What a game level practises, with only games that can practise it. */
export const GameSpecBody = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('maths'),
    skill: z.enum(MATHS_SKILLS),
    games: Games,
    max: z.number().int().min(10).max(1000).optional(),
    tables: z.array(z.number().int().min(2).max(12)).min(1).max(11).optional(),
    dens: z.array(z.number().int().min(2).max(12)).min(1).max(5).optional()
  }).refine(v => v.games.every(g => SKILL_GAMES[v.skill].includes(g)), { message: 'That game cannot practise this skill.', path: ['games'] }),
  z.object({
    type: z.literal('words'),
    words: z.array(z.string().max(40)).min(2, 'Pick at least two words.').max(20).transform(v => [...new Set(v)]),
    games: Games,
    sortBy: z.enum(['category', 'article']).optional()
  }).refine(v => v.games.every(g => WORD_GAMES.includes(g)), { message: 'That game cannot practise words.', path: ['games'] }),
  z.object({
    type: z.literal('sentences'),
    items: z.array(z.object({ text: z.string().trim().min(3).max(120).refine(t => t.includes(' '), 'Put a space between the words.'), sub: z.string().trim().max(160).optional(), meaning: LocText(160) })).min(1).max(30)
  }),
  z.object({ type: z.literal('mix') })
])

export const WordBody = z.object({
  key: z.string().trim().min(1).max(40).regex(/^[a-z0-9-]+$/, 'Letters a–z, digits and dashes'),
  category: z.string().trim().min(1).max(30).regex(/^[a-z0-9-]+$/),
  emoji: z.string().trim().min(1).max(16),
  forms: z.object({ uz: z.string().trim().min(1).max(60), ru: z.string().trim().min(1).max(60), en: z.string().trim().min(1).max(60), de: z.string().trim().max(60), zh: z.string().trim().max(30) }),
  article: z.enum(['der', 'die', 'das']).nullable(),
  pinyin: z.string().trim().max(60).nullable()
})

export const LessonBody = z.object({
  /** The unit of the same course it sits in; left out, it stays where it is. */
  unitId: z.number().int().positive().optional(),
  /** What a game level practises (game levels only). */
  game: GameSpecBody.optional(),
  title: LocText(160),
  summary: LocTextOpt(600),
  /** The topic's exercises in order (bank questions), without repeats. */
  questionIds: z.array(z.number().int().positive()).max(LESSON_PROBLEMS_MAX).optional().transform(v => (v ? [...new Set(v)] : v)),
  /** The topic's test questions in order, and its time limit in minutes. */
  testQuestionIds: z.array(z.number().int().positive()).max(LESSON_PROBLEMS_MAX).optional().transform(v => (v ? [...new Set(v)] : v)),
  testMinutes: z.number().int().min(1).max(180).optional(),
  premium: z.boolean(),
  status: z.enum(['draft', 'published']),
  /** The blocks in order; ones with an id are kept (so students' video positions stay), the rest added. */
  blocks: z.array(z.object({ id: z.number().int().positive().optional(), data: BlockBody })).max(60).optional()
})
