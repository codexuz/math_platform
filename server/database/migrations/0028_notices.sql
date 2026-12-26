CREATE TABLE "ad_seen" (
	"user_id" integer NOT NULL,
	"ad_id" integer NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ad_seen_user_id_ad_id_pk" PRIMARY KEY("user_id","ad_id")
);
--> statement-breakpoint
ALTER TABLE "ads" ADD COLUMN "kind" text DEFAULT 'ad' NOT NULL;--> statement-breakpoint
ALTER TABLE "ads" ADD COLUMN "texts" jsonb;--> statement-breakpoint
ALTER TABLE "ads" ADD COLUMN "countdown_sec" smallint DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE "ads" ADD COLUMN "repeat" text DEFAULT 'always' NOT NULL;--> statement-breakpoint
ALTER TABLE "ad_seen" ADD CONSTRAINT "ad_seen_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ad_seen" ADD CONSTRAINT "ad_seen_ad_id_ads_id_fk" FOREIGN KEY ("ad_id") REFERENCES "public"."ads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Story buttons that lead to pages which are gone: the contests to the games, the rest to the path.
UPDATE "story_slides" SET "link_url" = '/app/quests' WHERE "link_url" ~ '^/app/contests(/|$)';--> statement-breakpoint
UPDATE "story_slides" SET "link_url" = '/app' WHERE "link_url" ~ '^/app/(practice|topics|mistakes|learn)/?$';
