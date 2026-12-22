-- One course builder: a course has levels (A1, a school grade …), a level has units, a unit has
-- lessons, reviews, tests and a chest. Mock tests and exam formats are gone.
CREATE TABLE "course_levels" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"title" jsonb NOT NULL,
	"grade" smallint,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_levels" ADD CONSTRAINT "course_levels_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "course_levels_course_idx" ON "course_levels" USING btree ("course_id","position");--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "level_id" integer;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_level_id_course_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."course_levels"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "units" ADD COLUMN "chest_coins" smallint DEFAULT 25 NOT NULL;--> statement-breakpoint
ALTER TABLE "units" ADD COLUMN "level_id" integer;--> statement-breakpoint
-- Maths gets a level per grade its units had; a language starts as A1; the rest as one level.
INSERT INTO "course_levels" ("course_id", "title", "grade", "position")
SELECT DISTINCT c.id, jsonb_build_object('uz', u.grade || '-sinf', 'ru', u.grade || ' класс', 'en', 'Grade ' || u.grade), u.grade, u.grade::int
FROM "courses" c JOIN "units" u ON u.course_id = c.id WHERE c.subject = 'maths';--> statement-breakpoint
INSERT INTO "course_levels" ("course_id", "title", "position")
SELECT c.id, CASE WHEN c.subject IN ('en', 'de', 'zh')
  THEN '{"uz": "A1 · Boshlang‘ich", "ru": "A1 · Начальный", "en": "A1 · Beginner"}'::jsonb
  ELSE '{"uz": "Asosiy", "ru": "Основной", "en": "Main"}'::jsonb END, 0
FROM "courses" c WHERE NOT EXISTS (SELECT 1 FROM "course_levels" l WHERE l.course_id = c.id);--> statement-breakpoint
UPDATE "units" u SET "level_id" = l.id FROM "course_levels" l WHERE l.course_id = u.course_id AND (l.grade IS NULL OR l.grade = u.grade);--> statement-breakpoint
ALTER TABLE "units" ALTER COLUMN "level_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "units" ADD CONSTRAINT "units_level_id_course_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."course_levels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "units_level_idx" ON "units" USING btree ("level_id","position");--> statement-breakpoint
ALTER TABLE "units" DROP COLUMN "grade";--> statement-breakpoint
-- Results of mock tests go with the mock tests; a course's own timed tests stay.
DELETE FROM "attempts" WHERE "mode" = 'mock' AND "lesson_id" IS NULL;--> statement-breakpoint
UPDATE "attempts" SET "mode" = 'test' WHERE "mode" = 'mock';--> statement-breakpoint
ALTER TABLE "attempts" DROP COLUMN "test_id";--> statement-breakpoint
ALTER TABLE "courses" DROP COLUMN "diagnostic_test_id";--> statement-breakpoint
DROP TABLE "test_ratings";--> statement-breakpoint
DROP TABLE "tests";--> statement-breakpoint
DROP TABLE "exam_templates";--> statement-breakpoint
ALTER TABLE "lessons" ALTER COLUMN "kind" SET DEFAULT 'lesson';--> statement-breakpoint
UPDATE "lessons" SET "kind" = CASE
  WHEN "game"->>'type' = 'mix' THEN 'review'
  WHEN "kind" = 'topic' AND cardinality("test_question_ids") > 0 AND cardinality("question_ids") = 0
    AND NOT EXISTS (SELECT 1 FROM "lesson_blocks" b WHERE b.lesson_id = "lessons"."id") THEN 'test'
  ELSE 'lesson' END;--> statement-breakpoint
-- A test inside a topic becomes its own step right after it, with the goes students had at it.
UPDATE "lessons" SET "position" = "position" * 2;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "from_id" integer;--> statement-breakpoint
INSERT INTO "lessons" ("course_id", "unit_id", "kind", "title", "test_question_ids", "test_minutes", "premium", "status", "position", "from_id")
SELECT "course_id", "unit_id", 'test', (SELECT jsonb_object_agg(t.key, (CASE t.key WHEN 'ru' THEN 'Тест: ' ELSE 'Test: ' END) || t.value) FROM jsonb_each_text("title") t WHERE t.value <> ''),
  "test_question_ids", "test_minutes", "premium", "status", "position" + 1, "id"
FROM "lessons" WHERE "kind" = 'lesson' AND cardinality("test_question_ids") > 0;--> statement-breakpoint
UPDATE "attempts" a SET "lesson_id" = l.id FROM "lessons" l WHERE l.from_id = a.lesson_id AND a.mode = 'test';--> statement-breakpoint
ALTER TABLE "lessons" DROP COLUMN "from_id";--> statement-breakpoint
UPDATE "lessons" SET "test_question_ids" = '{}' WHERE "kind" <> 'test';--> statement-breakpoint
-- What pointed at mock tests elsewhere.
UPDATE "achievement_defs" SET "metric" = 'tests' WHERE "metric" = 'mocks';--> statement-breakpoint
UPDATE "ads" SET "placements" = array_remove("placements", 'catalogue') WHERE 'catalogue' = ANY("placements");--> statement-breakpoint
UPDATE "story_slides" SET "link_url" = '/app/practice' WHERE "link_url" LIKE '/app/mocks%';
