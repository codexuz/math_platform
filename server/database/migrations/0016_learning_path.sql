CREATE TABLE "level_plays" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"lesson_id" integer,
	"course_id" integer NOT NULL,
	"rounds" jsonb NOT NULL,
	"correct" smallint DEFAULT 0 NOT NULL,
	"total" smallint DEFAULT 0 NOT NULL,
	"combo" smallint DEFAULT 0 NOT NULL,
	"xp" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "level_results" (
	"user_id" integer NOT NULL,
	"lesson_id" integer NOT NULL,
	"stars" smallint NOT NULL,
	"plays" integer DEFAULT 1 NOT NULL,
	"finished_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "level_results_user_id_lesson_id_pk" PRIMARY KEY("user_id","lesson_id")
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"user_id" integer NOT NULL,
	"course_id" integer NOT NULL,
	"item" text NOT NULL,
	"box" smallint DEFAULT 0 NOT NULL,
	"due_on" date NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_user_id_course_id_item_pk" PRIMARY KEY("user_id","course_id","item")
);
--> statement-breakpoint
CREATE TABLE "units" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"title" jsonb NOT NULL,
	"emoji" text DEFAULT '🏝️' NOT NULL,
	"grade" smallint DEFAULT 1 NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "words" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"category" text NOT NULL,
	"emoji" text NOT NULL,
	"forms" jsonb NOT NULL,
	"article" text,
	"pinyin" text
);
--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "subject" text DEFAULT 'exam' NOT NULL;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "unit_id" integer;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "kind" text DEFAULT 'topic' NOT NULL;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "game" jsonb;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "parent_id" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "course_id" integer;--> statement-breakpoint
ALTER TABLE "level_plays" ADD CONSTRAINT "level_plays_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_plays" ADD CONSTRAINT "level_plays_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_plays" ADD CONSTRAINT "level_plays_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_results" ADD CONSTRAINT "level_results_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_results" ADD CONSTRAINT "level_results_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "units" ADD CONSTRAINT "units_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "level_plays_user_idx" ON "level_plays" USING btree ("user_id","finished_at");--> statement-breakpoint
CREATE INDEX "reviews_due_idx" ON "reviews" USING btree ("user_id","course_id","due_on");--> statement-breakpoint
CREATE INDEX "units_course_idx" ON "units" USING btree ("course_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "words_key" ON "words" USING btree ("key");--> statement-breakpoint
CREATE INDEX "words_category_idx" ON "words" USING btree ("category");--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_unit_id_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."units"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_parent_id_users_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lessons_unit_idx" ON "lessons" USING btree ("unit_id","position");--> statement-breakpoint
CREATE INDEX "users_parent_idx" ON "users" USING btree ("parent_id");--> statement-breakpoint
-- Chapters become units: one per chapter name of a course, in the order of their first topic.
INSERT INTO "units" ("course_id", "title", "emoji", "position")
SELECT "course_id", jsonb_build_object('uz', "name"), '📘', row_number() OVER (PARTITION BY "course_id" ORDER BY "first") - 1
FROM (SELECT "course_id", coalesce("section", '1-bo‘lim') AS "name", min("position") AS "first" FROM "lessons" GROUP BY 1, 2) c;--> statement-breakpoint
UPDATE "lessons" l SET "unit_id" = u."id" FROM "units" u
WHERE u."course_id" = l."course_id" AND u."title"->>'uz' = coalesce(l."section", '1-bo‘lim');--> statement-breakpoint
ALTER TABLE "lessons" ALTER COLUMN "unit_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "lessons" DROP COLUMN "section";