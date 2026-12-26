CREATE TABLE "game_rounds" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"course_id" integer NOT NULL,
	"game" text NOT NULL,
	"items" jsonb,
	"score" integer DEFAULT 0 NOT NULL,
	"correct" smallint DEFAULT 0 NOT NULL,
	"answered" smallint DEFAULT 0 NOT NULL,
	"xp" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "tug_matches" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"lang" text NOT NULL,
	"code" text,
	"questions" jsonb NOT NULL,
	"left_id" integer NOT NULL,
	"right_id" integer,
	"bot" jsonb,
	"left_answers" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"right_answers" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"left_seen" timestamp with time zone DEFAULT now() NOT NULL,
	"right_seen" timestamp with time zone,
	"left_gone" boolean DEFAULT false NOT NULL,
	"right_gone" boolean DEFAULT false NOT NULL,
	"left_again" boolean DEFAULT false NOT NULL,
	"right_again" boolean DEFAULT false NOT NULL,
	"next_id" integer,
	"left_paid" jsonb,
	"right_paid" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "game_rounds" ADD CONSTRAINT "game_rounds_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_rounds" ADD CONSTRAINT "game_rounds_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tug_matches" ADD CONSTRAINT "tug_matches_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tug_matches" ADD CONSTRAINT "tug_matches_left_id_users_id_fk" FOREIGN KEY ("left_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tug_matches" ADD CONSTRAINT "tug_matches_right_id_users_id_fk" FOREIGN KEY ("right_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "game_rounds_user_idx" ON "game_rounds" USING btree ("user_id","course_id","game");--> statement-breakpoint
CREATE INDEX "game_rounds_day_idx" ON "game_rounds" USING btree ("user_id","finished_at");--> statement-breakpoint
CREATE INDEX "tug_matches_waiting_idx" ON "tug_matches" USING btree ("course_id","created_at") WHERE "tug_matches"."starts_at" is null;--> statement-breakpoint
CREATE INDEX "tug_matches_created_idx" ON "tug_matches" USING btree ("created_at");--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "daily_goal";