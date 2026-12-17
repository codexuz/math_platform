CREATE TABLE "ads" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"format" text NOT NULL,
	"placements" text[] DEFAULT '{}'::text[] NOT NULL,
	"status" text DEFAULT 'paused' NOT NULL,
	"title" text,
	"body" text,
	"cta" text,
	"url" text NOT NULL,
	"image_url" text,
	"image_wide_url" text,
	"advertiser" text,
	"weight" integer DEFAULT 1 NOT NULL,
	"exams" text[] DEFAULT '{}'::text[] NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"max_views" integer,
	"views" integer DEFAULT 0 NOT NULL,
	"clicks" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_usage" (
	"id" serial PRIMARY KEY NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"feature" text NOT NULL,
	"user_id" integer,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"ms" integer DEFAULT 0 NOT NULL,
	"ok" boolean DEFAULT true NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"user_id" integer,
	"visitor" text NOT NULL,
	"path" text,
	"ref_id" integer,
	"placement" text,
	"device" text DEFAULT 'desktop' NOT NULL,
	"lang" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stories" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" jsonb NOT NULL,
	"cover_url" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"exams" text[] DEFAULT '{}'::text[] NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "story_seen" (
	"user_id" integer NOT NULL,
	"slide_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "story_seen_user_id_slide_id_pk" PRIMARY KEY("user_id","slide_id")
);
--> statement-breakpoint
CREATE TABLE "story_slides" (
	"id" serial PRIMARY KEY NOT NULL,
	"story_id" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"image_url" text NOT NULL,
	"caption" jsonb,
	"link_url" text,
	"link_label" jsonb,
	"duration_sec" smallint DEFAULT 5 NOT NULL,
	"background" text DEFAULT '#1E90FF' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "original_size" integer;--> statement-breakpoint
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_seen" ADD CONSTRAINT "story_seen_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_seen" ADD CONSTRAINT "story_seen_slide_id_story_slides_id_fk" FOREIGN KEY ("slide_id") REFERENCES "public"."story_slides"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_slides" ADD CONSTRAINT "story_slides_story_id_stories_id_fk" FOREIGN KEY ("story_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ads_status_idx" ON "ads" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ai_usage_created_idx" ON "ai_usage" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "ai_usage_user_idx" ON "ai_usage" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "events_type_created_idx" ON "events" USING btree ("type","created_at");--> statement-breakpoint
CREATE INDEX "events_user_created_idx" ON "events" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "events_ref_idx" ON "events" USING btree ("type","ref_id");--> statement-breakpoint
CREATE INDEX "stories_status_idx" ON "stories" USING btree ("status","position");--> statement-breakpoint
CREATE INDEX "story_slides_story_idx" ON "story_slides" USING btree ("story_id","position");