ALTER TABLE "users" ADD COLUMN "phone_verified" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Until now a number was only kept once the bot or Telegram had vouched for it.
UPDATE "users" SET "phone_verified" = true WHERE "phone" IS NOT NULL;--> statement-breakpoint
-- Passwords from the first version, unused since the bot's codes replaced them: those numbers were
-- never checked, so they must not start working again.
UPDATE "users" SET "password_hash" = NULL WHERE "password_hash" IS NOT NULL;
