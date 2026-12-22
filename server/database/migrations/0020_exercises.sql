CREATE TABLE "exercise_results" (
	"user_id" integer NOT NULL,
	"exercise_id" integer NOT NULL,
	"percent" smallint NOT NULL,
	"tries" integer DEFAULT 1 NOT NULL,
	"passed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exercise_results_user_id_exercise_id_pk" PRIMARY KEY("user_id","exercise_id")
);
--> statement-breakpoint
CREATE TABLE "exercises" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"lesson_id" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"form" text NOT NULL,
	"title" jsonb,
	"instructions" jsonb,
	"game" jsonb,
	"question_ids" integer[] DEFAULT '{}'::integer[] NOT NULL,
	"material" jsonb,
	"settings" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "words" ALTER COLUMN "emoji" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "answers" ADD COLUMN "marked" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "answers" ADD COLUMN "feedback" text;--> statement-breakpoint
ALTER TABLE "answers" ADD COLUMN "suggestion" jsonb;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "exercise_id" integer;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "mixed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "late" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "waiting" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "feedback" text;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "sequential" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "lesson_coins" smallint DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "completion_coins" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD COLUMN "words_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD COLUMN "done_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "minutes" smallint;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "opens_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "due_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "level_plays" ADD COLUMN "exercise_id" integer;--> statement-breakpoint
ALTER TABLE "question_reports" ADD COLUMN "dismissed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "units" ADD COLUMN "hidden" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "words" ADD COLUMN "image" text;--> statement-breakpoint
ALTER TABLE "words" ADD COLUMN "part" text;--> statement-breakpoint
ALTER TABLE "words" ADD COLUMN "example" jsonb;--> statement-breakpoint
ALTER TABLE "exercise_results" ADD CONSTRAINT "exercise_results_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_results" ADD CONSTRAINT "exercise_results_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "exercises_lesson_idx" ON "exercises" USING btree ("lesson_id","position");--> statement-breakpoint
CREATE INDEX "exercises_course_idx" ON "exercises" USING btree ("course_id");--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_plays" ADD CONSTRAINT "level_plays_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attempts_exercise_idx" ON "attempts" USING btree ("exercise_id","user_id");--> statement-breakpoint
CREATE INDEX "attempts_waiting_idx" ON "attempts" USING btree ("finished_at") WHERE "attempts"."waiting";--> statement-breakpoint
-- Exam courses were always open throughout.
UPDATE "courses" SET "sequential" = false WHERE "subject" = 'exam';--> statement-breakpoint
-- Every game of a lesson becomes an exercise of its own, passed by finishing it.
INSERT INTO "exercises" ("course_id", "lesson_id", "position", "form", "game", "settings")
SELECT l."course_id", l."id", g.n - 1, 'game', g.item, '{"tries":null,"pass":0,"minutes":null,"pick":null,"shuffleQuestions":false,"shuffleOptions":false,"partial":true,"answers":"each","marking":"teacher"}'
FROM "lessons" l
CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN l."game"->>'type' = 'set' THEN l."game"->'items' ELSE jsonb_build_array(l."game") END) WITH ORDINALITY AS g(item, n)
WHERE l."kind" = 'lesson' AND l."game" IS NOT NULL AND l."game"->>'type' <> 'mix'
ORDER BY l."id", g.n;--> statement-breakpoint
-- Its problems become one more, after the games, on the terms they had: any number of tries, done when finished.
INSERT INTO "exercises" ("course_id", "lesson_id", "position", "form", "question_ids", "settings")
SELECT l."course_id", l."id", (SELECT count(*) FROM "exercises" e WHERE e."lesson_id" = l."id"), 'quiz', l."question_ids", '{"tries":null,"pass":0,"minutes":null,"pick":null,"shuffleQuestions":false,"shuffleOptions":false,"partial":true,"answers":"each","marking":"teacher"}'
FROM "lessons" l WHERE l."kind" = 'lesson' AND cardinality(l."question_ids") > 0
ORDER BY l."id";--> statement-breakpoint
UPDATE "attempts" a SET "exercise_id" = e."id", "score" = coalesce(a."score", CASE WHEN a."finished_at" IS NOT NULL THEN jsonb_build_object('raw', a."correct", 'max', cardinality(a."question_ids"), 'scaled', round(100.0 * a."correct" / greatest(cardinality(a."question_ids"), 1))) END)
FROM "exercises" e WHERE a."mode" = 'lesson' AND e."lesson_id" = a."lesson_id" AND e."form" = 'quiz';--> statement-breakpoint
-- Best results: the stars of a lesson's games go to each of them, and problems count by their best finished try.
INSERT INTO "exercise_results" ("user_id", "exercise_id", "percent", "tries", "passed_at", "updated_at")
SELECT r."user_id", e."id", CASE r."stars" WHEN 3 THEN 100 WHEN 2 THEN 75 ELSE 50 END, r."plays", r."finished_at", r."finished_at"
FROM "level_results" r JOIN "exercises" e ON e."lesson_id" = r."lesson_id" AND e."form" = 'game';--> statement-breakpoint
INSERT INTO "exercise_results" ("user_id", "exercise_id", "percent", "tries", "passed_at", "updated_at")
SELECT a."user_id", a."exercise_id", max(round(100.0 * a."correct" / greatest(cardinality(a."question_ids"), 1))), count(*), min(a."finished_at"), max(a."finished_at")
FROM "attempts" a WHERE a."exercise_id" IS NOT NULL AND a."finished_at" IS NOT NULL GROUP BY 1, 2;--> statement-breakpoint
-- Lessons that were finished stay finished, and do not pay their coins again.
WITH done AS (
  SELECT u."id" AS user_id, l."id" AS lesson_id, now() AS at FROM "lessons" l CROSS JOIN "users" u
  WHERE l."kind" = 'lesson' AND CASE WHEN EXISTS (SELECT 1 FROM "exercises" e WHERE e."lesson_id" = l."id")
    THEN NOT EXISTS (SELECT 1 FROM "exercises" e WHERE e."lesson_id" = l."id" AND NOT EXISTS (SELECT 1 FROM "exercise_results" r WHERE r."exercise_id" = e."id" AND r."user_id" = u."id"))
    ELSE EXISTS (SELECT 1 FROM "lesson_progress" p WHERE p."lesson_id" = l."id" AND p."user_id" = u."id" AND p."completed_at" IS NOT NULL) END
), kept AS (
  INSERT INTO "lesson_progress" ("user_id", "lesson_id", "done_at") SELECT user_id, lesson_id, at FROM done
  ON CONFLICT ("user_id", "lesson_id") DO UPDATE SET "done_at" = excluded."done_at"
)
INSERT INTO "claims" ("user_id", "key", "coins") SELECT user_id, 'lesson:' || lesson_id, 0 FROM done ON CONFLICT DO NOTHING;--> statement-breakpoint
INSERT INTO "claims" ("user_id", "key", "coins") SELECT r."user_id", 'stars:' || r."lesson_id", 0 FROM "level_results" r WHERE r."stars" = 3 ON CONFLICT DO NOTHING;--> statement-breakpoint
-- What was gone through counts for the words of the lecture too.
UPDATE "lesson_progress" SET "words_at" = "completed_at" WHERE "completed_at" IS NOT NULL;--> statement-breakpoint
-- The games of lessons are exercises now: only reviews keep a result of their own.
DELETE FROM "level_results" r USING "lessons" l WHERE l."id" = r."lesson_id" AND l."kind" = 'lesson';
