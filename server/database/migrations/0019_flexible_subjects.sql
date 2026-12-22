CREATE TABLE "speech" (
	"id" serial PRIMARY KEY NOT NULL,
	"lang" text NOT NULL,
	"text" text NOT NULL,
	"file" text NOT NULL,
	"mime" text NOT NULL,
	"voice" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "courses" ALTER COLUMN "subject" SET DEFAULT 'general';--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "emoji" text;--> statement-breakpoint
ALTER TABLE "words" ADD COLUMN "notes" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "speech_text_key" ON "speech" USING btree ("lang","text");--> statement-breakpoint
CREATE UNIQUE INDEX "speech_file_key" ON "speech" USING btree ("file");--> statement-breakpoint
-- German articles and pinyin become notes of their languages.
UPDATE "words" SET "notes" = jsonb_strip_nulls(jsonb_build_object(
  'de', CASE WHEN "article" IS NOT NULL AND "forms"->>'de' <> '' THEN jsonb_build_object('article', "article") END,
  'zh', CASE WHEN "pinyin" <> '' AND "forms"->>'zh' <> '' THEN jsonb_build_object('reading', "pinyin") END));--> statement-breakpoint
UPDATE "words" SET "forms" = (SELECT jsonb_object_agg(f.key, f.value) FROM jsonb_each_text("forms") f WHERE f.value <> '' OR f.key IN ('uz', 'ru', 'en'));--> statement-breakpoint
ALTER TABLE "words" DROP COLUMN "article";--> statement-breakpoint
ALTER TABLE "words" DROP COLUMN "pinyin";