/**
 * The database. Questions carry their text per language in one `content` column and a
 * language-free answer key; exam formats live in `exam_templates` so a format change is data.
 */
import { sql } from 'drizzle-orm'
import { boolean, date, index, integer, jsonb, pgTable, primaryKey, real, serial, smallint, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'
import type { AnswerKey, Given } from '../../shared/utils/math-check'
import type { QuestionContent, Localized, TemplateSection, TemplateScale, QuestionType, AttemptScore } from '../../shared/utils/bank'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  phone: text('phone').notNull(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['student', 'parent', 'teacher', 'admin'] }).notNull().default('student'),
  locale: text('locale').notNull().default('uz'),
  grade: smallint('grade'),
  exam: text('exam').notNull().default('pm'),
  xp: integer('xp').notNull().default(0),
  streak: integer('streak').notNull().default(0),
  bestStreak: integer('best_streak').notNull().default(0),
  lastActiveDay: date('last_active_day'),
  /** Rewards: coins to spend in the shop, the daily XP goal, streak freezes owned, double XP until. */
  coins: integer('coins').notNull().default(0),
  dailyGoal: smallint('daily_goal').notNull().default(20),
  freezes: smallint('freezes').notNull().default(0),
  boostUntil: timestamp('boost_until', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [uniqueIndex('users_phone_key').on(t.phone)])

export const goals = pgTable('goals', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  exam: text('exam').notNull(),
  examDate: date('exam_date'),
  target: real('target'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.exam] })])

/** strand → topic. Names are per language. */
export const topics = pgTable('topics', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id'),
  slug: text('slug').notNull(),
  name: jsonb('name').$type<Localized>().notNull(),
  gradeFrom: smallint('grade_from').notNull().default(5),
  gradeTo: smallint('grade_to').notNull().default(11),
  position: integer('position').notNull().default(0),
  /** The exams this topic is taught for; the Learn page and daily practice show only the student's. */
  exams: text('exams').array().notNull().default(sql`'{ms}'::text[]`),
  /** The subject a topic belongs to on the Learn page: maths, critical thinking or English. */
  subject: text('subject', { enum: ['maths', 'thinking', 'english'] }).notNull().default('maths')
}, t => [uniqueIndex('topics_slug_key').on(t.slug), index('topics_parent_idx').on(t.parentId)])

export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  topicId: integer('topic_id').notNull().references(() => topics.id, { onDelete: 'restrict' }),
  type: text('type').$type<QuestionType>().notNull(),
  content: jsonb('content').$type<QuestionContent>().notNull(),
  answer: jsonb('answer').$type<AnswerKey>().notNull(),
  difficulty: smallint('difficulty').notNull().default(2),
  exams: text('exams').array().notNull().default(sql`'{ms}'::text[]`),
  source: text('source'),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('questions_topic_idx').on(t.topicId), index('questions_status_type_idx').on(t.status, t.type)])

export const examTemplates = pgTable('exam_templates', {
  key: text('key').primaryKey(),
  name: jsonb('name').$type<Localized>().notNull(),
  timeMin: integer('time_min').notNull(),
  sections: jsonb('sections').$type<TemplateSection[]>().notNull(),
  scale: jsonb('scale').$type<TemplateScale>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export const tests = pgTable('tests', {
  id: serial('id').primaryKey(),
  exam: text('exam').notNull().references(() => examTemplates.key),
  title: text('title').notNull(),
  kind: text('kind', { enum: ['mock', 'predicted'] }).notNull().default('mock'),
  questionIds: integer('question_ids').array().notNull(),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

/** A student's 1–5 star rating of a test, asked once after they finish it. */
export const testRatings = pgTable('test_ratings', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  testId: integer('test_id').notNull().references(() => tests.id, { onDelete: 'cascade' }),
  stars: smallint('stars').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.testId] }), index('test_ratings_test_idx').on(t.testId)])

export const attempts = pgTable('attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  mode: text('mode', { enum: ['mock', 'topic', 'daily', 'mistakes'] }).notNull(),
  testId: integer('test_id').references(() => tests.id, { onDelete: 'set null' }),
  topicId: integer('topic_id').references(() => topics.id, { onDelete: 'set null' }),
  questionIds: integer('question_ids').array().notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  deadlineAt: timestamp('deadline_at', { withTimezone: true }),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
  correct: integer('correct').notNull().default(0),
  score: jsonb('score').$type<AttemptScore>(),
  xp: integer('xp').notNull().default(0)
}, t => [index('attempts_user_idx').on(t.userId, t.startedAt)])

export const answers = pgTable('answers', {
  attemptId: integer('attempt_id').notNull().references(() => attempts.id, { onDelete: 'cascade' }),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  given: jsonb('given').$type<Given>(),
  correct: boolean('correct').notNull().default(false),
  /** Share of the question's marks earned, 0–1 (two-part and matching answers earn part marks). */
  share: real('share').notNull().default(0),
  flagged: boolean('flagged').notNull().default(false),
  timeMs: integer('time_ms').notNull().default(0),
  answeredAt: timestamp('answered_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.attemptId, t.questionId] })])

export const mastery = pgTable('mastery', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  topicId: integer('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade' }),
  level: real('level').notNull().default(0),
  seen: integer('seen').notNull().default(0),
  correct: integer('correct').notNull().default(0),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.userId, t.topicId] })])

export const mistakes = pgTable('mistakes', {
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  wrong: integer('wrong').notNull().default(1),
  lastWrongAt: timestamp('last_wrong_at', { withTimezone: true }).notNull().defaultNow(),
  resolvedAt: timestamp('resolved_at', { withTimezone: true })
}, t => [primaryKey({ columns: [t.userId, t.questionId] })])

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

/**
 * A contest room: a PIN-code room a student hosts for friends, or a one-on-one duel made by
 * random matching (with a bot when nobody else is waiting).
 */
export const rooms = pgTable('rooms', {
  id: serial('id').primaryKey(),
  kind: text('kind', { enum: ['pin', 'duel'] }).notNull(),
  pin: text('pin'),
  hostId: integer('host_id').references(() => users.id, { onDelete: 'cascade' }),
  topicId: integer('topic_id').references(() => topics.id, { onDelete: 'set null' }),
  questionIds: integer('question_ids').array().notNull(),
  /** Seconds per question. */
  perQuestion: smallint('per_question').notNull().default(30),
  status: text('status', { enum: ['lobby', 'live', 'done'] }).notNull().default('lobby'),
  /** Duel against a bot: its name and its score, decided when it starts. */
  bot: jsonb('bot').$type<{ name: string, score: number, correct: number }>(),
  startedAt: timestamp('started_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => [index('rooms_pin_idx').on(t.pin), index('rooms_kind_status_idx').on(t.kind, t.status)])

export interface PlayAnswer { q: number, correct: boolean, ms: number, points: number }

/**
 * One go at a contest: the daily challenge (`ref` = the day), a room (`ref` = r<id>) or a quick
 * maths game played in the browser (`ref` = a random key; only the score is kept).
 */
export const plays = pgTable('plays', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  kind: text('kind', { enum: ['daily', 'room', 'speed', 'truefalse', 'compare'] }).notNull(),
  ref: text('ref').notNull(),
  roomId: integer('room_id').references(() => rooms.id, { onDelete: 'cascade' }),
  questionIds: integer('question_ids').array().notNull().default(sql`'{}'::int[]`),
  answers: jsonb('answers').$type<PlayAnswer[]>().notNull().default([]),
  score: integer('score').notNull().default(0),
  correct: integer('correct').notNull().default(0),
  total: integer('total').notNull().default(0),
  xp: integer('xp').notNull().default(0),
  /** The question on screen (its index) and when it was shown: answer time is measured from it. */
  shownIdx: smallint('shown_idx').notNull().default(-1),
  shownAt: timestamp('shown_at', { withTimezone: true }),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp('finished_at', { withTimezone: true })
}, t => [
  uniqueIndex('plays_user_kind_ref_key').on(t.userId, t.kind, t.ref),
  index('plays_kind_ref_idx').on(t.kind, t.ref, t.score),
  index('plays_room_idx').on(t.roomId)
])

/**
 * An uploaded picture or sound, kept in object storage (S3 / MinIO, or a local folder in development)
 * under `key` and served from /media/<key>. Pictures are turned into WebP by a background job, which
 * fills in the size and a thumbnail; sounds get their length.
 */
export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  kind: text('kind', { enum: ['image', 'audio'] }).notNull(),
  key: text('key').notNull(),
  mime: text('mime').notNull(),
  size: integer('size').notNull(),
  name: text('name').notNull(),
  width: integer('width'),
  height: integer('height'),
  durationSec: real('duration_sec'),
  /** Smaller copies made by the media job, e.g. { thumb: 'img/…-320.webp' }. */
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
