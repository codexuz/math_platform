-- Numbers typed at the password sign-up were never checked. Without passwords such an account stays
-- signed in where it is, and the number is free for whoever proves it is theirs.
UPDATE "users" SET "phone" = NULL WHERE "phone" IS NOT NULL AND NOT "phone_verified";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "phone_verified";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "password_hash";