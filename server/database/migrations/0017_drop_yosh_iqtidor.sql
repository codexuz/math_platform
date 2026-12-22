-- The two "Yosh iqtidor" course outlines from 0009 go. One a teacher has already filled in (lesson
-- blocks or questions) is kept as a draft, hidden from students, so nobody's work is lost: an admin
-- can delete it in admin → Courses.
UPDATE "users" SET "course_id" = NULL
WHERE "course_id" IN (SELECT "id" FROM "courses" WHERE "slug" IN ('yosh-iqtidor-1', 'yosh-iqtidor-3'));--> statement-breakpoint
DELETE FROM "courses" c
WHERE c."slug" IN ('yosh-iqtidor-1', 'yosh-iqtidor-3')
  AND NOT EXISTS (
    SELECT 1 FROM "lessons" l
    WHERE l."course_id" = c."id"
      AND (l."question_ids" <> '{}' OR l."test_question_ids" <> '{}'
        OR EXISTS (SELECT 1 FROM "lesson_blocks" b WHERE b."lesson_id" = l."id"))
  );--> statement-breakpoint
UPDATE "courses" SET "status" = 'draft' WHERE "slug" IN ('yosh-iqtidor-1', 'yosh-iqtidor-3');
