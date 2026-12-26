-- Mock tests: whole tests of a level, stored apart from the lessons on its path.
-- The key first: a mock test names its level together with its course.
ALTER TABLE "course_levels" ADD CONSTRAINT "course_levels_id_course_key" UNIQUE("id","course_id");--> statement-breakpoint
CREATE TABLE "mock_answers" (
	"attempt_id" integer NOT NULL,
	"question_id" integer NOT NULL,
	"given" jsonb,
	"correct" boolean DEFAULT false NOT NULL,
	"share" real DEFAULT 0 NOT NULL,
	"flagged" boolean DEFAULT false NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mock_answers_attempt_id_question_id_pk" PRIMARY KEY("attempt_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "mock_attempts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"mock_id" integer NOT NULL,
	"question_ids" integer[] NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deadline_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone,
	"correct" integer DEFAULT 0 NOT NULL,
	"score" jsonb,
	"xp" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mock_questions" (
	"id" serial PRIMARY KEY NOT NULL,
	"mock_id" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"type" text NOT NULL,
	"content" jsonb NOT NULL,
	"answer" jsonb NOT NULL,
	"points" smallint DEFAULT 1 NOT NULL,
	"difficulty" smallint DEFAULT 2 NOT NULL,
	"created_by" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mock_tests" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"level_id" integer NOT NULL,
	"title" jsonb NOT NULL,
	"summary" jsonb,
	"minutes" smallint DEFAULT 60 NOT NULL,
	"premium" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "mock_answers" ADD CONSTRAINT "mock_answers_attempt_id_mock_attempts_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."mock_attempts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_answers" ADD CONSTRAINT "mock_answers_question_id_mock_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."mock_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_attempts" ADD CONSTRAINT "mock_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_attempts" ADD CONSTRAINT "mock_attempts_mock_id_mock_tests_id_fk" FOREIGN KEY ("mock_id") REFERENCES "public"."mock_tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_questions" ADD CONSTRAINT "mock_questions_mock_id_mock_tests_id_fk" FOREIGN KEY ("mock_id") REFERENCES "public"."mock_tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_questions" ADD CONSTRAINT "mock_questions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_level_fk" FOREIGN KEY ("level_id","course_id") REFERENCES "public"."course_levels"("id","course_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "mock_answers_question_idx" ON "mock_answers" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "mock_attempts_user_idx" ON "mock_attempts" USING btree ("user_id","mock_id","started_at");--> statement-breakpoint
CREATE INDEX "mock_attempts_mock_idx" ON "mock_attempts" USING btree ("mock_id","finished_at");--> statement-breakpoint
CREATE UNIQUE INDEX "mock_attempts_open_key" ON "mock_attempts" USING btree ("user_id","mock_id") WHERE "mock_attempts"."finished_at" is null;--> statement-breakpoint
CREATE INDEX "mock_questions_mock_idx" ON "mock_questions" USING btree ("mock_id","position");--> statement-breakpoint
CREATE INDEX "mock_tests_level_idx" ON "mock_tests" USING btree ("level_id","position");--> statement-breakpoint
CREATE INDEX "mock_tests_course_idx" ON "mock_tests" USING btree ("course_id");
