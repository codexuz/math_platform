ALTER TABLE "questions" ADD COLUMN "lesson_id" integer;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "exercise_id" integer;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "position" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "points" smallint DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "answers_question_idx" ON "answers" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "questions_lesson_idx" ON "questions" USING btree ("lesson_id","exercise_id","position");--> statement-breakpoint
CREATE INDEX "questions_exercise_idx" ON "questions" USING btree ("exercise_id");--> statement-breakpoint
-- Every use of a question: the exercises that list it, and the tests.
CREATE TEMP TABLE question_uses ON COMMIT DROP AS
SELECT u.*, row_number() OVER (PARTITION BY u.question_id ORDER BY (l.status = 'published') DESC, u.lesson_id, u.exercise_id NULLS LAST) AS n, u.question_id AS new_id
FROM (
	SELECT q.id AS question_id, x.lesson_id, x.id AS exercise_id, min(q.at)::int - 1 AS position
	FROM exercises x CROSS JOIN LATERAL unnest(x.question_ids) WITH ORDINALITY q(id, at) GROUP BY 1, 2, 3
	UNION ALL
	SELECT q.id, l.id, NULL, min(q.at)::int - 1
	FROM lessons l CROSS JOIN LATERAL unnest(l.test_question_ids) WITH ORDINALITY q(id, at) WHERE l.kind = 'test' GROUP BY 1, 2
) u JOIN lessons l ON l.id = u.lesson_id JOIN questions x ON x.id = u.question_id;--> statement-breakpoint
-- The first use keeps the question; every other one gets a copy of its own.
UPDATE question_uses SET new_id = nextval(pg_get_serial_sequence('questions', 'id')) WHERE n > 1;--> statement-breakpoint
INSERT INTO questions (id, lesson_id, exercise_id, position, topic_id, type, content, answer, difficulty, exams, source, status, created_by, created_at, updated_at)
SELECT u.new_id, u.lesson_id, u.exercise_id, u.position, q.topic_id, q.type, q.content, q.answer, q.difficulty, q.exams, q.source, q.status, q.created_by, q.created_at, q.updated_at
FROM question_uses u JOIN questions q ON q.id = u.question_id WHERE u.n > 1;--> statement-breakpoint
UPDATE questions q SET lesson_id = u.lesson_id, exercise_id = u.exercise_id, position = u.position FROM question_uses u WHERE u.n = 1 AND u.question_id = q.id;--> statement-breakpoint
-- What learners answered goes with the copy.
UPDATE answers a SET question_id = u.new_id FROM question_uses u JOIN attempts t ON t.exercise_id = u.exercise_id
WHERE u.n > 1 AND a.attempt_id = t.id AND a.question_id = u.question_id;--> statement-breakpoint
UPDATE answers a SET question_id = u.new_id FROM question_uses u JOIN attempts t ON t.lesson_id = u.lesson_id AND t.exercise_id IS NULL AND t.mode = 'test'
WHERE u.n > 1 AND u.exercise_id IS NULL AND a.attempt_id = t.id AND a.question_id = u.question_id;--> statement-breakpoint
UPDATE attempts t SET question_ids = (
	SELECT array_agg(coalesce(u.new_id, q.id) ORDER BY q.at) FROM unnest(t.question_ids) WITH ORDINALITY q(id, at)
	LEFT JOIN question_uses u ON u.question_id = q.id AND u.n > 1 AND u.lesson_id = t.lesson_id AND u.exercise_id IS NOT DISTINCT FROM t.exercise_id
) WHERE (t.exercise_id IN (SELECT exercise_id FROM question_uses WHERE n > 1) OR (t.exercise_id IS NULL AND t.mode = 'test' AND t.lesson_id IN (SELECT lesson_id FROM question_uses WHERE n > 1 AND exercise_id IS NULL)))
AND cardinality(t.question_ids) > 0;--> statement-breakpoint
-- A moment of a video may name a question of the same lesson only.
UPDATE lesson_blocks b SET data = jsonb_set(b.data, '{markers}', (
	SELECT coalesce(jsonb_agg(CASE
		WHEN u.new_id IS NOT NULL THEN jsonb_set(m.v, '{questionId}', to_jsonb(u.new_id))
		ELSE m.v - 'questionId' END ORDER BY m.at), '[]'::jsonb)
	FROM jsonb_array_elements(b.data -> 'markers') WITH ORDINALITY m(v, at)
	LEFT JOIN LATERAL (SELECT new_id FROM question_uses u WHERE u.lesson_id = b.lesson_id AND to_jsonb(u.question_id) = m.v -> 'questionId' ORDER BY u.n LIMIT 1) u ON true
)) WHERE jsonb_typeof(b.data -> 'markers') = 'array' AND b.data -> 'markers' <> '[]'::jsonb;--> statement-breakpoint
-- Blocks and exercises stand in one order: the blocks as they were, then the exercises.
UPDATE lesson_blocks b SET position = r.at FROM (SELECT id, row_number() OVER (PARTITION BY lesson_id ORDER BY position, id) - 1 AS at FROM lesson_blocks) r WHERE r.id = b.id AND b.position <> r.at;--> statement-breakpoint
UPDATE exercises x SET position = r.at FROM (
	SELECT e.id, row_number() OVER (PARTITION BY e.lesson_id ORDER BY e.position, e.id) - 1 + (SELECT count(*) FROM lesson_blocks b WHERE b.lesson_id = e.lesson_id) AS at FROM exercises e
) r WHERE r.id = x.id;
