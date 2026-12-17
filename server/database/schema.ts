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
  exam: text('exam').notNull().default('ms'),
  xp: integer('xp').notNull().default(0),
  streak: integer('streak').notNull().default(0),
  bestStreak: integer('best_streak').notNull().default(0),
  lastActiveDay: date('last_active_day'),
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
  position: integer('position').notNull().default(0)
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
