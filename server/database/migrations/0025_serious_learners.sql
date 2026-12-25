ALTER TABLE "users" ADD COLUMN "gender" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "birth_date" date;--> statement-breakpoint
-- The games (falling words, bridges, scales, number lines) become exercises. Each list of kinds
-- turns into the kinds of today that practise the same thing; all of a skill's kinds when none is left.
WITH can("skill", "kinds") AS (VALUES
    ('words', '["choose","truefalse","pairs","listen","sort","gap","write"]'::jsonb),
    ('numbers', '["choose","truefalse","sort","order","write"]'::jsonb),
    ('add', '["choose","truefalse","select","write"]'::jsonb),
    ('subtract', '["choose","truefalse","select","write"]'::jsonb),
    ('multiply', '["choose","truefalse","select","sort","write"]'::jsonb),
    ('divide', '["choose","truefalse","select","sort","write"]'::jsonb),
    ('fractions', '["choose","truefalse","select","sort","order","write"]'::jsonb)
  ), former("old", "now") AS (VALUES
    ('build', 'write'), ('build', 'order'), ('build', 'gap'), ('build', 'listen'), ('catch', 'choose'), ('catch', 'select'),
    ('place', 'write'), ('place', 'truefalse'), ('balance', 'write'), ('balance', 'truefalse')
  )
UPDATE "exercises" e SET "game" = jsonb_set(e."game", '{games}', coalesce((
    SELECT jsonb_agg(k."kind" ORDER BY k."at") FROM jsonb_array_elements_text(can."kinds") WITH ORDINALITY AS k("kind", "at")
    WHERE e."game"->'games' ? k."kind" OR EXISTS (SELECT 1 FROM former WHERE former."now" = k."kind" AND e."game"->'games' ? former."old")
  ), can."kinds"))
FROM can WHERE e."game"->>'type' IN ('maths', 'words') AND can."skill" = coalesce(e."game"->>'skill', 'words');--> statement-breakpoint
-- Started and never finished: their rounds are of the old kinds.
DELETE FROM "level_plays" WHERE "finished_at" IS NULL;
