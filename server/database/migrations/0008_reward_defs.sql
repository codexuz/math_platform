CREATE TABLE "achievement_defs" (
	"id" serial PRIMARY KEY NOT NULL,
	"metric" text NOT NULL,
	"steps" integer[] NOT NULL,
	"icon" text NOT NULL,
	"color" text DEFAULT 'primary' NOT NULL,
	"name" jsonb NOT NULL,
	"hint" jsonb,
	"active" boolean DEFAULT true NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quest_defs" (
	"id" serial PRIMARY KEY NOT NULL,
	"metric" text NOT NULL,
	"target" integer NOT NULL,
	"coins" integer DEFAULT 10 NOT NULL,
	"icon" text NOT NULL,
	"title" jsonb,
	"daily" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
-- Starting tasks and achievements (the ones that used to be built in); admins edit them from here.
INSERT INTO "quest_defs" ("metric", "target", "coins", "icon", "title", "daily", "position") VALUES
  ('xp', 50, 10, 'i-lucide-zap', '{"uz": "{n} XP to‘plang", "ru": "Наберите {n} XP", "en": "Earn {n} XP"}'::jsonb, true, 0),
  ('correct', 15, 10, 'i-lucide-circle-check', '{"uz": "{n} ta savolga to‘g‘ri javob bering", "ru": "Ответьте верно на {n} вопросов", "en": "Answer {n} questions right"}'::jsonb, false, 1),
  ('lessons', 2, 15, 'i-lucide-book-open-check', '{"uz": "{n} ta darsni tugating", "ru": "Пройдите {n} урока", "en": "Finish {n} lessons"}'::jsonb, false, 2),
  ('perfect', 1, 20, 'i-lucide-sparkles', '{"uz": "90%+ natija bilan dars tugating", "ru": "Пройдите урок на 90%+", "en": "Finish a lesson with 90%+"}'::jsonb, false, 3),
  ('combo', 5, 15, 'i-lucide-flame', '{"uz": "Ketma-ket {n} ta to‘g‘ri javob", "ru": "{n} верных ответов подряд", "en": "Get {n} right in a row"}'::jsonb, false, 4),
  ('minutes', 10, 10, 'i-lucide-timer', '{"uz": "{n} daqiqa mashq qiling", "ru": "Занимайтесь {n} минут", "en": "Practise for {n} minutes"}'::jsonb, false, 5);--> statement-breakpoint
INSERT INTO "achievement_defs" ("metric", "steps", "icon", "color", "name", "hint", "position") VALUES
  ('streak', ARRAY[3,7,30], 'i-lucide-flame', 'flame', '{"uz": "Olovli seriya", "ru": "Огненная серия", "en": "On fire"}'::jsonb, '{"uz": "{n} kunlik seriyaga yeting", "ru": "Достигните серии {n} дн.", "en": "Reach a {n}-day streak"}'::jsonb, 0),
  ('xp', ARRAY[100,1000,5000], 'i-lucide-zap', 'secondary', '{"uz": "XP yig‘uvchi", "ru": "Собиратель XP", "en": "XP collector"}'::jsonb, '{"uz": "{n} XP to‘plang", "ru": "Наберите {n} XP", "en": "Earn {n} XP"}'::jsonb, 1),
  ('perfect', ARRAY[1,5,20], 'i-lucide-sparkles', 'success', '{"uz": "Mukammal", "ru": "Без ошибок", "en": "Flawless"}'::jsonb, '{"uz": "{n} ta darsni xatosiz tugating", "ru": "Пройдите {n} уроков без ошибок", "en": "Finish {n} lessons with no mistakes"}'::jsonb, 2),
  ('topics', ARRAY[3,10,25], 'i-lucide-book-open-check', 'primary', '{"uz": "Bilag‘on", "ru": "Всезнайка", "en": "Know-it-all"}'::jsonb, '{"uz": "{n} ta mavzuda mashq qiling", "ru": "Порешайте {n} тем", "en": "Practise {n} topics"}'::jsonb, 3),
  ('mocks', ARRAY[1,3,10], 'i-lucide-clipboard-check', 'error', '{"uz": "Imtihonchi", "ru": "Экзаменатор", "en": "Exam taker"}'::jsonb, '{"uz": "{n} ta sinov imtihonini topshiring", "ru": "Сдайте {n} пробных экзаменов", "en": "Take {n} mock exams"}'::jsonb, 4),
  ('contests', ARRAY[1,10,50], 'i-lucide-trophy', 'info', '{"uz": "Musobaqa ishqibozi", "ru": "Любитель соревнований", "en": "Contest fan"}'::jsonb, '{"uz": "{n} ta musobaqa va o‘yinda qatnashing", "ru": "Сыграйте {n} соревнований и игр", "en": "Play {n} contests and games"}'::jsonb, 5);
