ALTER TABLE "lessons" ADD COLUMN "test_question_ids" integer[] DEFAULT '{}'::integer[] NOT NULL;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "test_minutes" smallint DEFAULT 15 NOT NULL;--> statement-breakpoint
ALTER TABLE "lessons" DROP COLUMN "assessment";