/**
 * The database. Everything taught lives in a course: levels, units, steps (lessons, reviews, tests),
 * and in a lesson its blocks and exercises. Questions belong to the exercise or the test that asks
 * them; their text per language is in one `content` column, with a language-free answer key.
 */
import { sql } from 'drizzle-orm'
import { bigint, boolean, customType, date, foreignKey, index, integer, jsonb, pgTable, primaryKey, real, serial, smallint, text, timestamp, unique, uniqueIndex, type AnyPgColumn } from 'drizzle-orm/pg-core'
import type { AnswerKey, Given } from '../../shared/utils/math-check'
import type { BadgeColor, BadgeKey, QuestKey } from '../../shared/utils/game'
import type { BlockData, BlockKind } from '../../shared/utils/lessons'
import { STEP_KINDS } from '../../shared/utils/path'
import type { CourseSubject } from '../../shared/utils/languages'
import type { Activity, Round, Word, WordForms, WordPart } from '../../shared/utils/rounds'
import { EXERCISE_FORMS, type ExerciseMaterial, type ExerciseSettings } from '../../shared/utils/exercises'
import type { QuestionContent, Localized, QuestionType, AttemptScore } from '../../shared/utils/bank'
import type { AdTexts } from '../../shared/utils/ads'
import type { ReportReason } from '../../shared/utils/given'
import type { ArcadeItem, ArcadeKind, ArcadePaid, PickItem } from '../../shared/utils/arcade'

/**
 * An answer, kept as jsonb. The driver has parsed it already when it arrives; drizzle's own jsonb
 * would parse a typed answer such as "45" once more, into a number.
 */
const givenJson = customType<{ data: Given, driverData: unknown }>({
  dataType: () => 'jsonb',
  toDriver: v => JSON.stringify(v),
  fromDriver: v => v as Given
})

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  /** +998…; empty for accounts made through Telegram without sharing a number. */
  phone: text('phone'),
  name: text('name').notNull(),
  /** Empty for accounts that only sign in with Telegram. */
  passwordHash: text('password_hash'),
  /** Telegram login (OpenID Connect): `sub` identifies the account; id and username are shown. */
  telegramSub: text('telegram_sub'),
  telegramId: bigint('telegram_id', { mode: 'number' }),
  telegramUsername: text('telegram_username'),
  role: text('role', { enum: ['student', 'teacher', 'admin'] }).notNull().default('student'),
  locale: text('locale').notNull().default('uz'),
  grade: smallint('grade'),
  /** Asked at the start; empty for accounts made before these questions. */
  gender: text('gender', { enum: ['girl', 'boy'] }),
  birthDate: date('birth_date'),
  /** Where the student studies: a region code from shared/utils/regions.ts, its district and the school. */
  region: text('region'),
  district: text('district'),
  school: text('school'),
  xp: integer('xp').notNull().default(0),
  streak: integer('streak').notNull().default(0),
  bestStreak: integer('best_streak').notNull().default(0),
  lastActiveDay: date('last_active_day'),
  /** Rewards: coins to spend in the shop, streak freezes owned, double XP until. */
  coins: integer('coins').notNull().default(0),
  freezes: smallint('freezes').notNull().default(0),
  boostUntil: timestamp('boost_until', { withTimezone: true }),
  /** When the student answered the onboarding questions; empty for a new Telegram account until then. */
  onboardedAt: timestamp('onboarded_at', { withTimezone: true }),
  /** The animal the learner picked (shared/utils/path.ts AVATARS). */
  avatar: text('avatar'),
  /** The course open on the map. */
  courseId: integer('course_id').references((): AnyPgColumn => courses.id, { onDelete: 'set null' }),
  /** The level of that course the learner chose; empty until they choose one. */
  levelId: integer('level_id').references((): AnyPgColumn => courseLevels.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [uniqueIndex('users_phone_key').on(t.phone), uniqueIndex('users_telegram_sub_key').on(t.telegramSub)])

/**
 * People who shared their phone number with the Telegram bot: the bot can send a login code to
 * that number's chat. The number is the one Telegram vouches for (the contact the user sent).
 */
/**
 * The mobile app's sign-ins: a long random token (kept hashed) sent as `Authorization: Bearer`.
 * Deleted on sign-out, with the account, or when unused for 90 days.
 */
export const appTokens = pgTable('app_tokens', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  device: text('device'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  lastUsedAt: timestamp('last_used_at', { withTimezone: true }).notNull().defaultNow()
}, t => [uniqueIndex('app_tokens_hash_key').on(t.tokenHash), index('app_tokens_user_idx').on(t.userId)])

/**
 * One-time codes that hand a sign-in between the browser and the app: from the Telegram sign-in
 * page to the app (`token`), and from the app into its web view (`web`). They live 2 minutes.
 */
export const appHandoffs = pgTable('app_handoffs', {
  codeHash: text('code_hash').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  purpose: text('purpose', { enum: ['token', 'web'] }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull()
})

export const telegramContacts = pgTable('telegram_contacts', {
  phone: text('phone').primaryKey(),
  chatId: bigint('chat_id', { mode: 'number' }).notNull(),
  telegramId: bigint('telegram_id', { mode: 'number' }).notNull(),
  name: text('name').notNull(),
  username: text('username'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

/** One-time login codes sent by the bot: hashed, short-lived, a few tries each. */
export const loginCodes = pgTable('login_codes', {
  id: serial('id').primaryKey(),
  phone: text('phone').notNull(),
  codeHash: text('code_hash').notNull(),
  tries: smallint('tries').notNull().default(0),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('login_codes_phone_idx').on(t.phone)])

/** A question of an exercise, or of a test when it has none. It goes with whatever it belongs to. */
export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  lessonId: integer('lesson_id').notNull().references((): AnyPgColumn => lessons.id, { onDelete: 'cascade' }),
  exerciseId: integer('exercise_id').references((): AnyPgColumn => exercises.id, { onDelete: 'cascade' }),
  position: integer('position').notNull().default(0),
  type: text('type').$type<QuestionType>().notNull(),
  content: jsonb('content').$type<QuestionContent>().notNull(),
  answer: jsonb('answer').$type<AnswerKey>().notNull(),
  /** How much it counts in the score, next to the other questions. */
  points: smallint('points').notNull().default(1),
  difficulty: smallint('difficulty').notNull().default(2),
  createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('questions_lesson_idx').on(t.lessonId, t.exerciseId, t.position), index('questions_exercise_idx').on(t.exerciseId)])

export const attempts = pgTable('attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  /** `test`: handed in as a whole; `lesson`: marked question by question. The others are practice of earlier versions. */
  mode: text('mode', { enum: ['test', 'lesson', 'topic', 'daily', 'mistakes'] }).notNull(),
  /** A lesson's problems, a review or a test: the step of the course they belong to. */
  lessonId: integer('lesson_id'),
  questionIds: integer('question_ids').array().notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  deadlineAt: timestamp('deadline_at', { withTimezone: true }),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
  correct: integer('correct').notNull().default(0),
  score: jsonb('score').$type<AttemptScore>(),
  xp: integer('xp').notNull().default(0),
  /** The exercise of the lesson it is a try at; empty for a review, a test, or practice. */
  exerciseId: integer('exercise_id').references((): AnyPgColumn => exercises.id, { onDelete: 'set null' }),
  /** Its options were mixed (the same way each time it is shown: shared/utils/exercises.ts `arrange`). */
  mixed: boolean('mixed').notNull().default(false),
  /** Handed in after the lesson was due. */
  late: boolean('late').notNull().default(false),
  /** Has written answers nobody has marked yet: its score is not final. */
  waiting: boolean('waiting').notNull().default(false),
  /** What the teacher wrote about the whole try. */
  feedback: text('feedback')
}, t => [index('attempts_user_idx').on(t.userId, t.startedAt), index('attempts_exercise_idx').on(t.exerciseId, t.userId), index('attempts_waiting_idx').on(t.finishedAt).where(sql`${t.waiting}`)])

export const answers = pgTable('answers', {
  attemptId: integer('attempt_id').notNull().references(() => attempts.id, { onDelete: 'cascade' }),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  given: givenJson('given'),
  correct: boolean('correct').notNull().default(false),
  /** Share of the question's marks earned, 0–1 (two-part and matching answers earn part marks). */
  share: real('share').notNull().default(0),
  flagged: boolean('flagged').notNull().default(false),
  timeMs: integer('time_ms').notNull().default(0),
  /** A written answer: whether it was marked, what the marker says about it, and the mark AI suggests to the teacher. */
  marked: boolean('marked').notNull().default(true),
  feedback: text('feedback'),
  suggestion: jsonb('suggestion').$type<{ share: number, feedback: string }>(),
  answeredAt: timestamp('answered_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.attemptId, t.questionId] }), index('answers_question_idx').on(t.questionId)])

/** A student's report that a question is wrong or unclear (the flag in the feedback banner). */
export const questionReports = pgTable('question_reports', {
  id: serial('id').primaryKey(),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  reason: text('reason').$type<ReportReason>().notNull(),
  note: text('note'),
  resolved: boolean('resolved').notNull().default(false),
  /** Closed without a change: there was no mistake. */
  dismissed: boolean('dismissed').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [uniqueIndex('question_reports_user_q').on(t.questionId, t.userId), index('question_reports_open_idx').on(t.resolved, t.questionId)])

/**
 * A mock test: a timed test of a whole level, apart from the lessons on its path. It has its own
 * questions, tries and answers; the course and its level must go together (the double key).
 */
export const mockTests = pgTable('mock_tests', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').notNull().references((): AnyPgColumn => courses.id, { onDelete: 'cascade' }),
  levelId: integer('level_id').notNull(),
  title: jsonb('title').$type<Localized>().notNull(),
  summary: jsonb('summary').$type<Localized>(),
  /** Its time limit. */
  minutes: smallint('minutes').notNull().default(60),
  premium: boolean('premium').notNull().default(false),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [
  foreignKey({ name: 'mock_tests_level_fk', columns: [t.levelId, t.courseId], foreignColumns: [courseLevels.id, courseLevels.courseId] }).onDelete('cascade'),
  index('mock_tests_level_idx').on(t.levelId, t.position), index('mock_tests_course_idx').on(t.courseId)
])

export const mockQuestions = pgTable('mock_questions', {
  id: serial('id').primaryKey(),
  mockId: integer('mock_id').notNull().references(() => mockTests.id, { onDelete: 'cascade' }),
  position: integer('position').notNull().default(0),
  type: text('type').$type<QuestionType>().notNull(),
  content: jsonb('content').$type<QuestionContent>().notNull(),
  answer: jsonb('answer').$type<AnswerKey>().notNull(),
  points: smallint('points').notNull().default(1),
  difficulty: smallint('difficulty').notNull().default(2),
  createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('mock_questions_mock_idx').on(t.mockId, t.position)])

/** A learner's try at a mock test, handed in as a whole. */
export const mockAttempts = pgTable('mock_attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  mockId: integer('mock_id').notNull().references(() => mockTests.id, { onDelete: 'cascade' }),
  questionIds: integer('question_ids').array().notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  deadlineAt: timestamp('deadline_at', { withTimezone: true }).notNull(),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
  correct: integer('correct').notNull().default(0),
  score: jsonb('score').$type<AttemptScore>(),
  xp: integer('xp').notNull().default(0)
}, t => [
  index('mock_attempts_user_idx').on(t.userId, t.mockId, t.startedAt), index('mock_attempts_mock_idx').on(t.mockId, t.finishedAt),
  // One open try at a time, also when Start is pressed on two devices at once.
  uniqueIndex('mock_attempts_open_key').on(t.userId, t.mockId).where(sql`${t.finishedAt} is null`)
])

export const mockAnswers = pgTable('mock_answers', {
  attemptId: integer('attempt_id').notNull().references(() => mockAttempts.id, { onDelete: 'cascade' }),
  questionId: integer('question_id').notNull().references(() => mockQuestions.id, { onDelete: 'cascade' }),
  given: givenJson('given'),
  correct: boolean('correct').notNull().default(false),
  share: real('share').notNull().default(0),
  flagged: boolean('flagged').notNull().default(false),
  answeredAt: timestamp('answered_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.attemptId, t.questionId] }), index('mock_answers_question_idx').on(t.questionId)])

/** One row per student per day (Tashkent time): drives streaks, active days and study time. */
export const activity = pgTable('activity', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  day: date('day').notNull(),
  solved: integer('solved').notNull().default(0),
  correct: integer('correct').notNull().default(0),
  seconds: integer('seconds').notNull().default(0),
  xp: integer('xp').notNull().default(0)
}, t => [primaryKey({ columns: [t.userId, t.day] })])

/** Rewards taken once, such as a daily task (`q:<day>:<key>`). */
export const claims = pgTable('claims', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  key: text('key').notNull(),
  coins: integer('coins').notNull().default(0),
  claimedAt: timestamp('claimed_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.key] })])

/** A daily task admins set: what it measures, the target, the coins and its title per language. */
export const questDefs = pgTable('quest_defs', {
  id: serial('id').primaryKey(),
  metric: text('metric').$type<QuestKey>().notNull(),
  target: integer('target').notNull(),
  coins: integer('coins').notNull().default(10),
  icon: text('icon').notNull(),
  /** `{n}` stands for the target. */
  title: jsonb('title').$type<Localized>(),
  daily: boolean('daily').notNull().default(false),
  active: boolean('active').notNull().default(true),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

/** An achievement admins set: what it counts, the step for each level, its name, icon and colour. */
export const achievementDefs = pgTable('achievement_defs', {
  id: serial('id').primaryKey(),
  metric: text('metric').$type<BadgeKey>().notNull(),
  steps: integer('steps').array().notNull(),
  icon: text('icon').notNull(),
  color: text('color').$type<BadgeColor>().notNull().default('primary'),
  name: jsonb('name').$type<Localized>().notNull(),
  /** What to do for the next level; `{n}` stands for the next step. */
  hint: jsonb('hint').$type<Localized>(),
  active: boolean('active').notNull().default(true),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

/**
 * An uploaded picture or sound, kept in object storage (S3 / MinIO, or a local folder in development)
 * as <key>/main (and <key>/thumb for pictures) and served from /media/<key>. Pictures are stored
 * compressed (WebP) as they are uploaded; a background job reads each sound's length.
 */
export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  kind: text('kind', { enum: ['image', 'audio', 'video', 'file'] }).notNull(),
  key: text('key').notNull(),
  mime: text('mime').notNull(),
  /** Bytes stored, and bytes as uploaded (before compression). */
  size: integer('size').notNull(),
  originalSize: integer('original_size'),
  name: text('name').notNull(),
  width: integer('width'),
  height: integer('height'),
  durationSec: real('duration_sec'),
  /** Extra copies and their types, e.g. { thumb: 'image/webp' }. */
  variants: jsonb('variants').$type<Record<string, string>>().notNull().default({}),
  status: text('status', { enum: ['processing', 'ready', 'failed'] }).notNull().default('processing'),
  createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [uniqueIndex('media_key_key').on(t.key), index('media_kind_idx').on(t.kind, t.createdAt)])

/**
 * A long-running task done in the background (Redis queue, or in the app's own process when there
 * is no Redis): what was asked, how far it is, and what came of it. The admin Jobs page reads this.
 */
export const jobs = pgTable('jobs', {
  id: serial('id').primaryKey(),
  type: text('type').notNull(),
  status: text('status', { enum: ['queued', 'active', 'done', 'failed'] }).notNull().default('queued'),
  /** 0–100. */
  progress: smallint('progress').notNull().default(0),
  data: jsonb('data').$type<Record<string, unknown>>().notNull().default({}),
  result: jsonb('result').$type<Record<string, unknown>>(),
  error: text('error'),
  attempts: smallint('attempts').notNull().default(0),
  createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp('started_at', { withTimezone: true }),
  finishedAt: timestamp('finished_at', { withTimezone: true })
}, t => [index('jobs_status_idx').on(t.status, t.createdAt)])

/**
 * Settings the admin edits in the app (AI providers, ads), one JSON value per key. Secrets inside
 * (API keys) are stored encrypted; see server/utils/secrets.ts.
 */
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedBy: integer('updated_by').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

/**
 * The AI tutor's conversations. A thread is one place the student asked from: a lesson
 * (`lesson:12`), a practice question (`q:<attempt>:<question>`) or the tutor page (`general`).
 * Photos the student sends are passed to the model once and not kept; `image` only marks that one was sent.
 */
export const tutorMessages = pgTable('tutor_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  thread: text('thread').notNull(),
  role: text('role', { enum: ['user', 'assistant'] }).notNull(),
  content: text('content').notNull(),
  image: boolean('image').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('tutor_messages_thread_idx').on(t.userId, t.thread, t.id)])

/** One call to an AI provider: who, what for, which model, the tokens it took and whether it worked. */
export const aiUsage = pgTable('ai_usage', {
  id: serial('id').primaryKey(),
  provider: text('provider', { enum: ['openai', 'gemini', 'easyvoice', 'speechify'] }).notNull(),
  model: text('model').notNull(),
  /** translate, solution, generate, course, explain, tutor, speech. */
  feature: text('feature').notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  inputTokens: integer('input_tokens').notNull().default(0),
  outputTokens: integer('output_tokens').notNull().default(0),
  ms: integer('ms').notNull().default(0),
  ok: boolean('ok').notNull().default(true),
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('ai_usage_created_idx').on(t.createdAt), index('ai_usage_user_idx').on(t.userId, t.createdAt)])

/**
 * What people do in the app, for the admin's statistics: page views, ad views and clicks, story
 * views. `visitor` is a random id kept in a cookie, so visits before signing in count too; no IP
 * addresses are stored.
 */
export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  type: text('type', { enum: ['page_view', 'ad_view', 'ad_click', 'story_view', 'story_click'] }).notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  visitor: text('visitor').notNull(),
  path: text('path'),
  /** The ad, story slide … the event is about. */
  refId: integer('ref_id'),
  /** Where an ad was shown (its placement). */
  placement: text('placement'),
  device: text('device', { enum: ['phone', 'tablet', 'desktop', 'bot'] }).notNull().default('desktop'),
  lang: text('lang'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [
  index('events_type_created_idx').on(t.type, t.createdAt),
  index('events_user_created_idx').on(t.userId, t.createdAt),
  index('events_ref_idx').on(t.type, t.refId)
])

/**
 * A house ad. `format` decides how it looks: display (a picture banner), native (a card in the page:
 * picture, title, text and a button), text (a title and a line, like a search ad), anchor (a bar
 * stuck to the bottom of the screen) or interstitial (a full-screen card between screens).
 * It runs in the listed placements, between the dates.
 */
export const ads = pgTable('ads', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  /** Our own news, which always runs, or an ad. */
  kind: text('kind', { enum: ['news', 'ad'] }).notNull().default('ad'),
  format: text('format', { enum: ['display', 'native', 'text', 'anchor', 'sheet', 'interstitial'] }).notNull(),
  placements: text('placements').array().notNull().default(sql`'{}'::text[]`),
  status: text('status', { enum: ['active', 'paused'] }).notNull().default('paused'),
  title: text('title'),
  body: text('body'),
  cta: text('cta'),
  /** The same texts in Russian and English. */
  texts: jsonb('texts').$type<AdTexts>(),
  /** Empty when it leads nowhere. */
  url: text('url').notNull(),
  imageUrl: text('image_url'),
  /** A picture for wide screens (display ads); imageUrl is used on phones. */
  imageWideUrl: text('image_wide_url'),
  advertiser: text('advertiser'),
  /** Chance of being picked against other ads in the same placement. */
  weight: integer('weight').notNull().default(1),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  /** Stop after this many views (null: no limit). */
  maxViews: integer('max_views'),
  /** Sheets and full pages: seconds before they can be closed, and how often one learner gets them. */
  countdownSec: smallint('countdown_sec').notNull().default(5),
  repeat: text('repeat', { enum: ['once', 'daily', 'always'] }).notNull().default('always'),
  views: integer('views').notNull().default(0),
  clicks: integer('clicks').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('ads_status_idx').on(t.status)])

/** When a learner last had a sheet or a full page, on the site or in the app. */
export const adSeen = pgTable('ad_seen', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  adId: integer('ad_id').notNull().references(() => ads.id, { onDelete: 'cascade' }),
  seenAt: timestamp('seen_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.adId] })])

/** A story: a round cover on the home screen that opens full-screen slides, as on Instagram. */
export const stories = pgTable('stories', {
  id: serial('id').primaryKey(),
  title: jsonb('title').$type<Localized>().notNull(),
  coverUrl: text('cover_url').notNull(),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  position: integer('position').notNull().default(0),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('stories_status_idx').on(t.status, t.position)])

export const storySlides = pgTable('story_slides', {
  id: serial('id').primaryKey(),
  storyId: integer('story_id').notNull().references(() => stories.id, { onDelete: 'cascade' }),
  position: integer('position').notNull().default(0),
  imageUrl: text('image_url').notNull(),
  /** Text over the picture, and a button that opens a link. */
  caption: jsonb('caption').$type<Localized>(),
  linkUrl: text('link_url'),
  linkLabel: jsonb('link_label').$type<Localized>(),
  /** Seconds the slide stays on screen. */
  durationSec: smallint('duration_sec').notNull().default(5),
  background: text('background').notNull().default('#1E90FF')
}, t => [index('story_slides_story_idx').on(t.storyId, t.position)])

/** Which slides a student has seen; a story's ring turns grey once all its slides are seen. */
export const storySeen = pgTable('story_seen', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  slideId: integer('slide_id').notNull().references(() => storySlides.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.slideId] })])

/**
 * A course is a path: levels of units, units of steps (`lessons`). Its subject is
 * maths, a language, or any other school subject. Premium ones show a lock until paid
 * access exists.
 */
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull(),
  /** A language's code, maths, or general (any other school subject). */
  subject: text('subject').$type<CourseSubject>().notNull().default('general'),
  /** Its picture; without one, the usual one of its subject. */
  emoji: text('emoji'),
  title: jsonb('title').$type<Localized>().notNull(),
  description: jsonb('description').$type<Localized>(),
  coverUrl: text('cover_url'),
  premium: boolean('premium').notNull().default(false),
  /** An archived course keeps everything and is shown to nobody. */
  status: text('status', { enum: ['draft', 'published', 'archived'] }).notNull().default('draft'),
  /** Each step opens once the one before it is done; otherwise all are open. */
  sequential: boolean('sequential').notNull().default(true),
  /** Coins for finishing a lesson, and for finishing the whole course; paid once. */
  lessonCoins: smallint('lesson_coins').notNull().default(5),
  completionCoins: smallint('completion_coins').notNull().default(0),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [uniqueIndex('courses_slug_key').on(t.slug)])

/**
 * A level of a course, easiest first: a language's A1 and A2, a school grade in maths. The learner
 * picks one and walks its units; a course with a single level shows no picker.
 */
export const courseLevels = pgTable('course_levels', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: jsonb('title').$type<Localized>().notNull(),
  /** The school grade it suits, when it has one: learners of that grade start here. */
  grade: smallint('grade'),
  position: integer('position').notNull().default(0)
}, t => [index('course_levels_course_idx').on(t.courseId, t.position), unique('course_levels_id_course_key').on(t.id, t.courseId)])

/** A unit of a level: a row of steps on the path with a chest at the end. */
export const units = pgTable('units', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  levelId: integer('level_id').notNull().references(() => courseLevels.id, { onDelete: 'cascade' }),
  title: jsonb('title').$type<Localized>().notNull(),
  /** The picture by its name. */
  emoji: text('emoji').notNull().default('🏝️'),
  /** Coins in the chest at its end. */
  chestCoins: smallint('chest_coins').notNull().default(25),
  /** Kept from learners, with everything in it. */
  hidden: boolean('hidden').notNull().default(false),
  position: integer('position').notNull().default(0)
}, t => [index('units_course_idx').on(t.courseId, t.position), index('units_level_idx').on(t.levelId, t.position)])

/**
 * A step of a unit. A `lesson` has a lecture (its blocks: videos, notes, files), words and
 * exercises (rows of `exercises`). A `review` repeats the unit's lessons. A `test` is timed and scored at the end, with no help.
 */
export const lessons = pgTable('lessons', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  unitId: integer('unit_id').notNull().references(() => units.id, { onDelete: 'cascade' }),
  kind: text('kind', { enum: STEP_KINDS }).notNull().default('lesson'),
  title: jsonb('title').$type<Localized>().notNull(),
  summary: jsonb('summary').$type<Localized>(),
  /** The test's time limit in minutes. */
  testMinutes: smallint('test_minutes').notNull().default(15),
  premium: boolean('premium').notNull().default(false),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  position: integer('position').notNull().default(0),
  /** How long the lesson takes, as the teacher puts it. */
  minutes: smallint('minutes'),
  /** Closed until then. */
  opensAt: timestamp('opens_at', { withTimezone: true }),
  /** Work handed in later is marked late. */
  dueAt: timestamp('due_at', { withTimezone: true }),
  /** Total video length, kept in step with the blocks. */
  durationSec: integer('duration_sec').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('lessons_course_idx').on(t.courseId, t.position), index('lessons_unit_idx').on(t.unitId, t.position)])

/** One piece of a lesson's lecture, in order: a video, a note or a file. */
export const lessonBlocks = pgTable('lesson_blocks', {
  id: serial('id').primaryKey(),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  position: integer('position').notNull().default(0),
  kind: text('kind').$type<BlockKind>().notNull(),
  data: jsonb('data').$type<BlockData>().notNull()
}, t => [index('lesson_blocks_lesson_idx').on(t.lessonId, t.position)])

/**
 * An exercise of a lesson: questions of its own (alone, about a reading text or about a
 * recording) or practice, with its own settings (shared/utils/exercises.ts).
 */
export const exercises = pgTable('exercises', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  position: integer('position').notNull().default(0),
  form: text('form', { enum: EXERCISE_FORMS }).notNull(),
  /** Its name; without one, the usual one of its kind. */
  title: jsonb('title').$type<Localized>(),
  instructions: jsonb('instructions').$type<Localized>(),
  /** What practice is about. */
  game: jsonb('game').$type<Activity>(),
  material: jsonb('material').$type<ExerciseMaterial>(),
  settings: jsonb('settings').$type<ExerciseSettings>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('exercises_lesson_idx').on(t.lessonId, t.position), index('exercises_course_idx').on(t.courseId)])

/** A learner's best at an exercise. */
export const exerciseResults = pgTable('exercise_results', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  exerciseId: integer('exercise_id').notNull().references(() => exercises.id, { onDelete: 'cascade' }),
  percent: smallint('percent').notNull(),
  tries: integer('tries').notNull().default(1),
  passedAt: timestamp('passed_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.exerciseId] })])

/** A student's place in a lesson: where each video stopped, what they went through, and when they finished all of it. */
export const lessonProgress = pgTable('lesson_progress', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  /** Seconds watched per video block id. */
  positions: jsonb('positions').$type<Record<string, number>>().notNull().default({}),
  /** Went through the lecture, and through the words. */
  completedAt: timestamp('completed_at', { withTimezone: true }),
  wordsAt: timestamp('words_at', { withTimezone: true }),
  /** The lesson was finished. It stays finished when exercises are added later. */
  doneAt: timestamp('done_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.lessonId] })])

/**
 * A word every language course shares: one picture and meaning, with its form in each language
 * (German with its article, Chinese with its pinyin).
 */
export const words = pgTable('words', {
  id: serial('id').primaryKey(),
  key: text('key').notNull(),
  category: text('category').notNull(),
  /** Its picture: an uploaded one, or an emoji where there is none. */
  image: text('image'),
  emoji: text('emoji').notNull().default(''),
  forms: jsonb('forms').$type<WordForms>().notNull(),
  /** By language: the article of a noun, how the word is read, and words that go with it. */
  notes: jsonb('notes').$type<Word['notes']>().notNull().default({}),
  /** Its part of speech. */
  part: text('part').$type<WordPart>(),
  /** A sentence with the word, in each language it is written in. */
  example: jsonb('example').$type<Partial<WordForms>>()
}, t => [uniqueIndex('words_key').on(t.key), index('words_category_idx').on(t.category)])

/**
 * Recordings of words and sentences, one for each text of a language. A voice service makes them
 * (server/utils/speech.ts) or a teacher uploads one; the file is in the media storage under its key.
 */
export const speech = pgTable('speech', {
  id: serial('id').primaryKey(),
  lang: text('lang').notNull(),
  text: text('text').notNull(),
  /** Changes with every new recording, so players never keep an old one. */
  file: text('file').notNull(),
  mime: text('mime').notNull(),
  /** Who speaks: a service with its voice, like "easyvoice:af_heart", or "upload". */
  voice: text('voice').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [uniqueIndex('speech_text_key').on(t.lang, t.text), uniqueIndex('speech_file_key').on(t.file)])

/** One go at a lesson's practice or a review step, or a repeat of what is due (no lesson). The rounds are kept so the answers can be checked. */
export const levelPlays = pgTable('level_plays', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }),
  /** The exercise of the lesson; empty for a review, or the words of a lesson. */
  exerciseId: integer('exercise_id').references(() => exercises.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  rounds: jsonb('rounds').$type<Round[]>().notNull(),
  correct: smallint('correct').notNull().default(0),
  total: smallint('total').notNull().default(0),
  /** The most right answers in a row. */
  combo: smallint('combo').notNull().default(0),
  xp: integer('xp').notNull().default(0),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp('finished_at', { withTimezone: true })
}, t => [index('level_plays_user_idx').on(t.userId, t.finishedAt)])

/** A round of a game on the missions page. Its questions are kept until it is scored; the score stays, for the learner's best. */
export const gameRounds = pgTable('game_rounds', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  game: text('game').$type<ArcadeKind>().notNull(),
  items: jsonb('items').$type<ArcadeItem[]>(),
  score: integer('score').notNull().default(0),
  correct: smallint('correct').notNull().default(0),
  answered: smallint('answered').notNull().default(0),
  xp: integer('xp').notNull().default(0),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp('finished_at', { withTimezone: true })
}, t => [index('game_rounds_user_idx').on(t.userId, t.courseId, t.game), index('game_rounds_day_idx').on(t.userId, t.finishedAt)])

/**
 * A tug-of-war match. Both players answer the same questions at their own pace; each one's answers
 * are a list of their own, so nothing one sends can overwrite the other's. The bot's answers are set
 * when the match starts, with the moment of each. Everything else follows from the clock.
 */
export const tugMatches = pgTable('tug_matches', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  /** The language the questions are in. */
  lang: text('lang').notNull(),
  /** For a friend to join with; empty when any rival will do. */
  code: text('code'),
  questions: jsonb('questions').$type<PickItem[]>().notNull(),
  leftId: integer('left_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  rightId: integer('right_id').references(() => users.id, { onDelete: 'cascade' }),
  bot: jsonb('bot').$type<[number, number][]>(),
  leftAnswers: jsonb('left_answers').$type<number[]>().notNull().default([]),
  rightAnswers: jsonb('right_answers').$type<number[]>().notNull().default([]),
  /** When each was last heard from, and whether they left. */
  leftSeen: timestamp('left_seen', { withTimezone: true }).notNull().defaultNow(),
  rightSeen: timestamp('right_seen', { withTimezone: true }),
  leftGone: boolean('left_gone').notNull().default(false),
  rightGone: boolean('right_gone').notNull().default(false),
  /** Who wants a rematch, and the match it became. */
  leftAgain: boolean('left_again').notNull().default(false),
  rightAgain: boolean('right_again').notNull().default(false),
  nextId: integer('next_id'),
  leftPaid: jsonb('left_paid').$type<ArcadePaid>(),
  rightPaid: jsonb('right_paid').$type<ArcadePaid>(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  /** The first question; empty while waiting for a rival. */
  startsAt: timestamp('starts_at', { withTimezone: true }),
  /** The end of the minute, or the moment someone left. */
  endsAt: timestamp('ends_at', { withTimezone: true })
}, t => [index('tug_matches_waiting_idx').on(t.courseId, t.createdAt).where(sql`${t.startsAt} is null`), index('tug_matches_created_idx').on(t.createdAt)])

/** A learner's best result at a review step. */
export const levelResults = pgTable('level_results', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: integer('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  stars: smallint('stars').notNull(),
  plays: integer('plays').notNull().default(1),
  finishedAt: timestamp('finished_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.lessonId] })])

/**
 * Spaced repetition: when each word (`w:<key>`) or lesson (`l:<lesson id>`) comes back. A right
 * answer moves it to a longer wait, a wrong one back to tomorrow.
 */
export const reviews = pgTable('reviews', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: integer('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  item: text('item').notNull(),
  box: smallint('box').notNull().default(0),
  dueOn: date('due_on').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.courseId, t.item] }), index('reviews_due_idx').on(t.userId, t.courseId, t.dueOn)])
