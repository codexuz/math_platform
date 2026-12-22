-- The shared question bank goes, with what stood on it: topics and their mastery, the mistakes list,
-- exam goals, contests and rooms. Questions that no exercise and no test asks are deleted.
DROP TABLE "goals" CASCADE;--> statement-breakpoint
DROP TABLE "mastery" CASCADE;--> statement-breakpoint
DROP TABLE "mistakes" CASCADE;--> statement-breakpoint
DROP TABLE "plays" CASCADE;--> statement-breakpoint
DROP TABLE "rooms" CASCADE;--> statement-breakpoint
DROP TABLE "topics" CASCADE;--> statement-breakpoint
DELETE FROM "questions" WHERE "lesson_id" IS NULL;--> statement-breakpoint
-- Practice from the bank that was left open cannot go on.
DELETE FROM "attempts" WHERE "finished_at" IS NULL AND "mode" IN ('topic', 'daily', 'mistakes');--> statement-breakpoint
-- Nobody marks a review: written answers in one no longer wait for a teacher.
UPDATE "attempts" SET "waiting" = false WHERE "waiting" AND "exercise_id" IS NULL AND "mode" <> 'test';--> statement-breakpoint
DELETE FROM "achievement_defs" WHERE "metric" = 'contests';--> statement-breakpoint
-- The badge for topics practised already counted finished lessons: now it counts those alone.
UPDATE "achievement_defs" SET "hint" = '{"uz": "{n} ta darsni tugating", "ru": "Пройди {n} уроков", "en": "Finish {n} lessons"}'::jsonb WHERE "metric" = 'topics' AND "hint" ->> 'uz' = '{n} ta mavzuda mashq qiling';--> statement-breakpoint
UPDATE "achievement_defs" SET "metric" = 'lessons' WHERE "metric" = 'topics';--> statement-breakpoint
-- Exam courses that came with the site and were never written: names of lessons with nothing in them.
DELETE FROM "courses" c WHERE c."subject" = 'exam' AND NOT EXISTS (
  SELECT 1 FROM "lessons" l WHERE l."course_id" = c."id" AND (
    EXISTS (SELECT 1 FROM "lesson_blocks" b WHERE b."lesson_id" = l."id") OR EXISTS (SELECT 1 FROM "exercises" x WHERE x."lesson_id" = l."id")
    OR EXISTS (SELECT 1 FROM "questions" q WHERE q."lesson_id" = l."id") OR EXISTS (SELECT 1 FROM "lesson_progress" p WHERE p."lesson_id" = l."id")));--> statement-breakpoint
-- The other exam courses were hidden from learners: they stay so, in the archive, as ordinary courses.
UPDATE "courses" SET "subject" = 'general', "status" = CASE WHEN "status" = 'published' THEN 'archived' ELSE "status" END WHERE "subject" = 'exam';--> statement-breakpoint
-- What was meant for learners of a school nobody can choose now would show to everyone: it rests instead.
UPDATE "ads" SET "status" = 'paused' WHERE cardinality("exams") > 0 AND NOT ('pm' = ANY("exams"));--> statement-breakpoint
UPDATE "stories" SET "status" = 'draft' WHERE cardinality("exams") > 0 AND NOT ('pm' = ANY("exams"));--> statement-breakpoint
DROP INDEX "questions_topic_idx";--> statement-breakpoint
DROP INDEX "questions_status_type_idx";--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "lesson_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "ads" DROP COLUMN "exams";--> statement-breakpoint
ALTER TABLE "attempts" DROP COLUMN "topic_id";--> statement-breakpoint
ALTER TABLE "courses" DROP COLUMN "exams";--> statement-breakpoint
ALTER TABLE "exercises" DROP COLUMN "question_ids";--> statement-breakpoint
ALTER TABLE "lessons" DROP COLUMN "test_question_ids";--> statement-breakpoint
ALTER TABLE "questions" DROP COLUMN "topic_id";--> statement-breakpoint
ALTER TABLE "questions" DROP COLUMN "exams";--> statement-breakpoint
ALTER TABLE "questions" DROP COLUMN "source";--> statement-breakpoint
ALTER TABLE "questions" DROP COLUMN "status";--> statement-breakpoint
ALTER TABLE "stories" DROP COLUMN "exams";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "exam";
