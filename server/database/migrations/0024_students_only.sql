-- One kind of learner: every account is a student. Children's profiles lived under a parent's account and never signed in.
-- A parent's sign-in (phone, Telegram, the app) goes to their child with the most progress, who keeps everything they earned.
CREATE TEMP TABLE "heirs" ON COMMIT DROP AS
SELECT DISTINCT ON (p."id") p."id" AS "parent", c."id" AS "child", p."phone", p."telegram_sub", p."telegram_id", p."telegram_username"
FROM "users" p JOIN "users" c ON c."parent_id" = p."id"
WHERE p."role" = 'parent' AND p."xp" <= c."xp"
ORDER BY p."id", c."xp" DESC, c."last_active_day" DESC NULLS LAST, c."id";
--> statement-breakpoint
UPDATE "users" u SET "phone" = NULL, "telegram_sub" = NULL, "telegram_id" = NULL, "telegram_username" = NULL FROM "heirs" h WHERE u."id" = h."parent";
--> statement-breakpoint
UPDATE "users" u SET "phone" = h."phone", "telegram_sub" = h."telegram_sub", "telegram_id" = h."telegram_id", "telegram_username" = h."telegram_username" FROM "heirs" h WHERE u."id" = h."child";
--> statement-breakpoint
UPDATE "app_tokens" t SET "user_id" = h."child" FROM "heirs" h WHERE t."user_id" = h."parent";
--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "users_parent_id_users_id_fk";
--> statement-breakpoint
DROP INDEX "users_parent_idx";
--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "parent_id";
--> statement-breakpoint
-- The parent's own row, now without a sign-in, goes if nothing was ever played with it. Other profiles are kept.
DELETE FROM "users" u USING "heirs" h
WHERE u."id" = h."parent" AND u."xp" = 0
  AND NOT EXISTS (SELECT 1 FROM "attempts" x WHERE x."user_id" = u."id")
  AND NOT EXISTS (SELECT 1 FROM "level_plays" x WHERE x."user_id" = u."id")
  AND NOT EXISTS (SELECT 1 FROM "lesson_progress" x WHERE x."user_id" = u."id")
  AND NOT EXISTS (SELECT 1 FROM "exercise_results" x WHERE x."user_id" = u."id");
--> statement-breakpoint
UPDATE "users" SET "role" = 'student' WHERE "role" = 'parent';
