ALTER TABLE "lessons" DROP CONSTRAINT "lessons_topic_id_topics_id_fk";
--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "diagnostic_test_id" integer;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "question_ids" integer[] DEFAULT '{}'::integer[] NOT NULL;--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_diagnostic_test_id_tests_id_fk" FOREIGN KEY ("diagnostic_test_id") REFERENCES "public"."tests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" DROP COLUMN "topic_id";--> statement-breakpoint
-- A lesson's problems were its exercise blocks' questions: they move onto the lesson, in order.
UPDATE "lessons" l SET "question_ids" = sub.ids FROM (
  SELECT b."lesson_id", array_agg(e.q::int ORDER BY b."position", b."id", e.ord) AS ids
  FROM "lesson_blocks" b CROSS JOIN LATERAL jsonb_array_elements_text(b."data"->'questionIds') WITH ORDINALITY AS e(q, ord)
  WHERE b."kind" = 'exercise'
  GROUP BY b."lesson_id"
) sub WHERE l."id" = sub."lesson_id";--> statement-breakpoint
DELETE FROM "lesson_blocks" WHERE "kind" = 'exercise';
