import { z } from 'zod'
import { QUESTION_TYPES, type QuestionType } from '#shared/utils/bank'
import { isAdPlacement, isAdUrl, placementDef } from '#shared/utils/ads'
import { isStoryLink, STORY_MAX_SEC, STORY_MIN_SEC } from '#shared/utils/stories'
import { BADGE_COLORS, BADGE_KEYS, QUEST_KEYS } from '#shared/utils/game'
import { frameUrl, LESSON_PROBLEMS_MAX, VIDEO_SOURCES } from '#shared/utils/lessons'
import { isSubject, isTaughtLang, languageOf } from '#shared/utils/languages'
import { ANSWER_TIMES, EXERCISE_FORMS, MARKERS } from '#shared/utils/exercises'
import { GAME_KINDS, MATHS_SKILLS, SKILL_GAMES, WORD_GAMES, WORD_PARTS } from '#shared/utils/rounds'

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
  items: z.array(z.string().max(300)).max(8).optional(),
  unit: z.string().trim().max(20).optional(),
  solution: z.string().max(8000).optional()
})

const Key: z.ZodType<AnswerKey> = z.lazy(() => z.union([
  z.object({ kind: z.literal('choice'), value: z.string().max(4) }),
  z.object({ kind: z.literal('choices'), value: z.array(z.string().max(4)).max(8) }),
  z.object({ kind: z.literal('number'), value: z.string().max(100), tolerance: z.number().min(0).max(1000).optional() }),
  z.object({ kind: z.literal('expression'), value: z.string().max(200) }),
  z.object({ kind: z.literal('order'), value: z.array(z.string().max(20)).max(10) }),
  z.object({ kind: z.literal('text'), value: z.string().max(200), alts: z.array(z.string().max(200)).max(10).optional(), typos: z.number().int().min(0).max(3).optional(), exact: z.boolean().optional() }),
  z.object({ kind: z.literal('essay'), min: z.number().int().min(0).max(1000).optional(), max: z.number().int().min(1).max(1000).optional(), rubric: z.string().max(4000).optional() }),
  z.object({ kind: z.literal('parts'), value: z.record(z.string().max(4), Key) })
]))

export const QuestionBody = z.object({
  topicId: z.number().int().positive(),
  type: z.enum(QUESTION_TYPES as [QuestionType, ...QuestionType[]]),
  content: z.object({ uz: Text, ru: Text.optional(), en: Text.optional() }),
  answer: Key,
  difficulty: z.number().int().min(1).max(5),
  /** Empty for a question written in a course: it stays out of contests and exam practice. */
  exams: z.array(z.string().max(10)).max(5).default([]),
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

export const idParam = (v: string | undefined) => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw createError({ statusCode: 400, statusMessage: 'Bad id' })
  return n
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
  linkUrl: z.string().trim().max(1000).refine(v => !v || isStoryLink(v), 'A slide link is https://… or a page such as /app/practice').nullable().optional().transform(v => v || null),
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

export const LocText = (max: number) => z.object({ uz: z.string().trim().min(1).max(max), ru: z.string().trim().max(max).optional(), en: z.string().trim().max(max).optional() })
export const LocTextOpt = (max: number) => z.object({ uz: z.string().trim().max(max), ru: z.string().trim().max(max).optional(), en: z.string().trim().max(max).optional() })
  .nullable().optional().transform(v => (v && v.uz ? v : null))

/** What a course teaches: any language by its code, maths, exam or general. */
export const Subject = z.string().refine(isSubject, 'An unknown subject')
export const LangCode = z.string().refine(isTaughtLang, 'An unknown language')
export const CourseBody = z.object({
  subject: Subject,
  emoji: z.string().trim().max(16).nullable().optional().transform(v => v || null),
  title: LocText(120),
  description: LocTextOpt(500),
  coverUrl: z.string().max(300).regex(/^\/media\/img\//).nullable().optional().transform(v => v || null),
  exams: z.array(z.enum(['pm', 'ax', 'mu'])).min(1).max(3),
  premium: z.boolean(),
  status: z.enum(['draft', 'published', 'archived']),
  /** Each step opens once the one before it is done; otherwise all are open. */
  sequential: z.boolean().optional(),
  /** Coins for finishing a lesson, and the whole course. */
  lessonCoins: z.number().int().min(0).max(CHEST_COINS_MAX).optional(),
  completionCoins: z.number().int().min(0).max(1000).optional(),
  position: z.number().int().min(0).max(1000)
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
  z.object({ kind: z.literal('image'), url: z.string().max(300).regex(/^\/media\/img\/[\w/-]+$/, 'Upload a picture.'), caption: LocTextOpt(300) }),
  z.object({ kind: z.literal('audio'), url: z.string().max(300).regex(/^\/media\/audio\/[\w/-]+$/, 'Upload a recording.'), title: LocTextOpt(160), transcript: z.string().trim().max(10_000).nullable().optional().transform(v => v || null) }),
  z.object({ kind: z.literal('words'), words: z.array(z.string().max(40)).min(1, 'Pick at least one word.').max(60).transform(v => [...new Set(v)]) }),
  z.object({ kind: z.literal('file'), mediaId: z.number().int().positive(), title: LocTextOpt(160) }),
  z.object({ kind: z.literal('embed'), url: z.string().trim().max(1000).refine(v => !!frameUrl(v), 'Paste a link that starts with https://').transform(v => frameUrl(v)!), title: LocTextOpt(160) })
])

export const LevelBody = z.object({
  title: LocText(60),
  /** The school grade it is for, when levels are grades. */
  grade: z.number().int().min(1).max(11).nullable()
})

export const UnitBody = z.object({
  title: LocText(80),
  emoji: z.string().trim().min(1).max(16),
  /** Coins in the chest after the unit's last step. */
  chestCoins: z.number().int().min(0).max(CHEST_COINS_MAX),
  /** Kept from learners, with everything in it. */
  hidden: z.boolean().optional()
})

const Games = z.array(z.enum(GAME_KINDS)).min(1).max(GAME_KINDS.length).transform(v => [...new Set(v)])
/** One exercise of a lesson, with only games that can practise it. */
export const ActivityBody = z.discriminatedUnion('type', [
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
  z.object({
    type: z.literal('match'),
    items: z.array(z.object({ left: LocText(60), right: LocText(80), emoji: z.string().trim().max(16).optional().transform(v => v || undefined) })).min(2, 'Write at least two pairs.').max(24)
      .refine(v => new Set(v.map(p => p.left.uz.toLowerCase())).size === v.length && new Set(v.map(p => p.right.uz.toLowerCase())).size === v.length, 'Two pairs share a card. Every card needs one match only.')
  }),
  z.object({
    type: z.literal('groups'),
    groups: z.array(z.object({ name: LocText(40), items: z.array(LocText(60)).min(2, 'Each group needs two things or more.').max(12) })).min(2, 'Make at least two groups.').max(3)
      .refine(v => new Set(v.flatMap(g => g.items.map(i => i.uz.toLowerCase()))).size === v.flatMap(g => g.items).length, 'The same thing is written twice.')
  })
])

const wordFields = z.object({
  category: z.string().trim().min(1).max(30).regex(/^[a-z0-9-]+$/),
  /** Its picture: an uploaded one; an emoji stands in where there is none. */
  image: z.string().max(300).regex(/^\/media\/img\/[\w/-]+$/, 'Upload a picture.').nullable().optional().transform(v => v || null),
  emoji: z.string().trim().max(16).default(''),
  part: z.enum(WORD_PARTS).nullable().optional().transform(v => v ?? null),
  example: z.record(z.string(), z.string().trim().max(200)).nullable().optional()
    .transform((v) => {
      const kept = Object.entries(v ?? {}).filter(([k, t]) => t && isTaughtLang(k))
      return kept.length ? Object.fromEntries(kept) as Partial<WordForms> : null
    }),
  forms: z.object({ uz: z.string().trim().min(1).max(60), ru: z.string().trim().min(1).max(60), en: z.string().trim().min(1).max(60) }).catchall(z.string().trim().max(60))
    .transform(f => Object.fromEntries(Object.entries(f).filter(([k, v]) => v && isTaughtLang(k))) as WordForms),
  notes: z.record(z.string(), z.object({ article: z.string().trim().max(10).optional(), reading: z.string().trim().max(80).optional(), related: z.string().trim().max(200).optional() })).default({})
})
const tidyWord = <T extends { forms: WordForms, notes: Record<string, WordNote> }>({ notes, ...w }: T) => ({
  ...w,
  // An article only as the language has it, a reading only where the language has one, and neither without the word.
  notes: Object.fromEntries(Object.entries(notes).flatMap(([lang, n]) => {
    const { articles, reading } = languageOf(lang)
    const kept = { ...(n.article && articles?.includes(n.article) ? { article: n.article } : {}), ...(n.reading && reading ? { reading: n.reading } : {}), ...(n.related ? { related: n.related } : {}) }
    return w.forms[lang] && Object.keys(kept).length ? [[lang, kept]] : []
  })) as Word['notes']
})
/** A word without its key, which a list gives it. */
export const WordFields = wordFields.transform(tidyWord)
export const WordBody = wordFields.extend({ key: z.string().trim().min(1).max(40).regex(/^[a-z0-9-]+$/, 'Letters a–z, digits and dashes') }).transform(tidyWord)
/** A word as a course file of before had it, with its German article and pinyin beside the forms. */
export const FileWord = z.preprocess((v) => {
  if (!v || typeof v !== 'object' || 'notes' in v) return v
  const { article, pinyin, ...w } = v as Record<string, unknown>
  return { ...w, notes: { ...(article ? { de: { article } } : {}), ...(pinyin ? { zh: { reading: pinyin } } : {}) } }
}, WordBody)

const uniqueIds = z.array(z.number().int().positive()).max(LESSON_PROBLEMS_MAX).transform(v => [...new Set(v)])
/** A text that may be emptied, and that stays as it is when left out. */
const LocKeep = (max: number) => z.object({ uz: z.string().trim().max(max), ru: z.string().trim().max(max).optional(), en: z.string().trim().max(max).optional() }).nullable().optional().transform(v => (v && !v.uz ? null : v))
const When = z.string().datetime({ offset: true }).nullable().optional().transform(v => (v ? new Date(v) : v as null | undefined))

export const SettingsBody = z.object({
  tries: z.number().int().min(1).max(50).nullable(),
  pass: z.number().int().min(0).max(100),
  minutes: z.number().int().min(1).max(180).nullable(),
  pick: z.number().int().min(1).max(LESSON_PROBLEMS_MAX).nullable(),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  partial: z.boolean(),
  answers: z.enum(ANSWER_TIMES),
  marking: z.enum(MARKERS)
})
const MaterialBody = z.object({
  title: LocTextOpt(160),
  passage: LocTextOpt(20_000),
  audio: z.string().max(300).regex(/^\/media\/audio\/[\w/-]+$/, 'Upload a recording.').nullable().optional(),
  transcript: z.string().trim().max(10_000).nullable().optional().transform(v => v || null),
  plays: z.number().int().min(0).max(20).default(0),
  showTranscript: z.boolean().default(true)
})
/** An exercise's changes: what is left out stays as it is. Its form is chosen once. */
export const ExerciseBody = z.object({
  title: LocKeep(120),
  instructions: LocKeep(1000),
  game: ActivityBody.nullable().optional(),
  /** Bank questions in order, without repeats. */
  questionIds: uniqueIds.optional(),
  material: MaterialBody.nullable().optional(),
  settings: SettingsBody.optional()
})
export const NewExercise = ExerciseBody.extend({ form: z.enum(EXERCISE_FORMS) })

/** A step's changes: what is left out stays as it is. */
export const LessonBody = z.object({
  /** The unit of the same course it sits in; left out, it stays where it is. */
  unitId: z.number().int().positive().optional(),
  /** A lesson's exercises in a new order. */
  exercises: z.array(z.number().int().positive()).max(EXERCISES_MAX).optional(),
  title: LocText(160).optional(),
  summary: LocKeep(600),
  /** About how long a lesson takes, when it opens and when its exercises are due. */
  minutes: z.number().int().min(1).max(600).nullable().optional(),
  opensAt: When,
  dueAt: When,
  /** A test's questions in order, and its time limit in minutes. */
  testQuestionIds: uniqueIds.optional(),
  testMinutes: z.number().int().min(1).max(180).optional(),
  premium: z.boolean().optional(),
  status: z.enum(['draft', 'published']).optional(),
  /** The blocks in order; ones with an id are kept (so students' video positions stay), the rest added. One that only moves needs no data. */
  blocks: z.array(z.object({ id: z.number().int().positive().optional(), data: BlockBody.optional() }).refine(b => b.id || b.data, 'A new block needs its content.')).max(60).optional()
})
