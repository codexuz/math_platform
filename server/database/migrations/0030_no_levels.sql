-- Courses no longer have levels: a course is one row of units, with its grade and its mock tests of its own.
ALTER TABLE "courses" ADD COLUMN "grade" smallint;--> statement-breakpoint
UPDATE "courses" c SET "grade" = g.grade FROM (
  SELECT course_id, min(grade) AS grade FROM "course_levels" GROUP BY course_id HAVING count(*) = count(grade) AND min(grade) = max(grade)
) g WHERE g.course_id = c.id;--> statement-breakpoint
-- The start of each level was open to everyone: a course made of several stays open, so nobody is locked out.
UPDATE "courses" SET "sequential" = false WHERE id IN (SELECT course_id FROM "units" GROUP BY course_id HAVING count(DISTINCT level_id) > 1);--> statement-breakpoint
-- Units and mock tests keep the order learners had them in.
UPDATE "units" u SET "position" = o.n FROM (
  SELECT u.id, row_number() OVER (PARTITION BY u.course_id ORDER BY l.position, l.id, u.position, u.id) - 1 AS n FROM "units" u JOIN "course_levels" l ON l.id = u.level_id
) o WHERE o.id = u.id;--> statement-breakpoint
UPDATE "mock_tests" m SET "position" = o.n FROM (
  SELECT m.id, row_number() OVER (PARTITION BY m.course_id ORDER BY l.position, l.id, m.position, m.id) - 1 AS n FROM "mock_tests" m JOIN "course_levels" l ON l.id = m.level_id
) o WHERE o.id = m.id;--> statement-breakpoint
-- Names of mock tests repeat from level to level, so each takes the name of its level.
UPDATE "mock_tests" m SET "title" = (
  SELECT jsonb_object_agg(t.key, left(t.value || ' (' || coalesce(l.title->>t.key, l.title->>'uz') || ')', 160)) FROM jsonb_each_text(m.title) t WHERE t.value <> ''
) FROM "course_levels" l WHERE l.id = m.level_id AND (SELECT count(*) FROM "course_levels" x WHERE x.course_id = m.course_id) > 1;--> statement-breakpoint
ALTER TABLE "mock_tests" DROP CONSTRAINT "mock_tests_level_fk";--> statement-breakpoint
ALTER TABLE "units" DROP CONSTRAINT "units_level_id_course_levels_id_fk";--> statement-breakpoint
DROP INDEX "mock_tests_level_idx";--> statement-breakpoint
DROP INDEX "units_level_idx";--> statement-breakpoint
DROP INDEX "mock_tests_course_idx";--> statement-breakpoint
ALTER TABLE "mock_tests" DROP COLUMN "level_id";--> statement-breakpoint
ALTER TABLE "units" DROP COLUMN "level_id";--> statement-breakpoint
DROP TABLE "course_levels";--> statement-breakpoint
CREATE INDEX "mock_tests_course_idx" ON "mock_tests" USING btree ("course_id","position");
