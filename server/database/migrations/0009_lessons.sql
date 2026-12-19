CREATE TABLE "courses" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" jsonb NOT NULL,
	"description" jsonb,
	"cover_url" text,
	"exams" text[] DEFAULT '{pm,ax,mu}'::text[] NOT NULL,
	"premium" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lesson_blocks" (
	"id" serial PRIMARY KEY NOT NULL,
	"lesson_id" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"kind" text NOT NULL,
	"data" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lesson_progress" (
	"user_id" integer NOT NULL,
	"lesson_id" integer NOT NULL,
	"positions" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_progress_user_id_lesson_id_pk" PRIMARY KEY("user_id","lesson_id")
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"section" text,
	"title" jsonb NOT NULL,
	"summary" jsonb,
	"topic_id" integer,
	"premium" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"duration_sec" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "lesson_id" integer;--> statement-breakpoint
ALTER TABLE "lesson_blocks" ADD CONSTRAINT "lesson_blocks_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "courses_slug_key" ON "courses" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "lesson_blocks_lesson_idx" ON "lesson_blocks" USING btree ("lesson_id","position");--> statement-breakpoint
CREATE INDEX "lessons_course_idx" ON "lessons" USING btree ("course_id","position");
--> statement-breakpoint
-- Draft courses from the teacher's books, one lesson per chapter; admins add the videos and publish them.
INSERT INTO "courses" ("slug", "title", "description", "position") VALUES ('yosh-iqtidor-1', '{"uz": "Yosh iqtidor · 1-qism"}'::jsonb, '{"uz": "Matematika: 20 mavzu, har birida o‘qituvchi masalalarni video darsda yechib ko‘rsatadi."}'::jsonb, 0);--> statement-breakpoint
INSERT INTO "lessons" ("course_id", "section", "title", "position") VALUES
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Qo‘shish va ayirishga doir sodda masalalar"}'::jsonb, 0),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Ko‘paytirish va bo‘lishga doir sodda masalalar"}'::jsonb, 1),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "To‘rt amalga doir sodda masalalar"}'::jsonb, 2),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Raqamlar va natural sonlar"}'::jsonb, 3),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Xona birliklari"}'::jsonb, 4),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Uzunlikka doir masalalar"}'::jsonb, 5),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Og‘irlikka doir masalalar"}'::jsonb, 6),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Vaqtga doir masalalar"}'::jsonb, 7),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Hafta kunlari va kalendar"}'::jsonb, 8),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Yoshga doir masalalar"}'::jsonb, 9),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Natural sonlarni taqqoslash"}'::jsonb, 10),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Natural sonlarni yaxlitlash va sonlar o‘qi"}'::jsonb, 11),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Harakatga doir masalalar"}'::jsonb, 12),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Qoldiqli bo‘lish"}'::jsonb, 13),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Yig‘indiga doir masalalar yechish"}'::jsonb, 14),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Ayirmaga doir masalalar yechish"}'::jsonb, 15),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Ko‘paytma va bo‘linmaga doir masalalar yechish"}'::jsonb, 16),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Qism topishga doir masalalar"}'::jsonb, 17),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Oddiy kasrlar"}'::jsonb, 18),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-1'), NULL, '{"uz": "Geometrik shakllar"}'::jsonb, 19);--> statement-breakpoint
INSERT INTO "courses" ("slug", "title", "description", "position") VALUES ('yosh-iqtidor-3', '{"uz": "Yosh iqtidor · 3-qism"}'::jsonb, '{"uz": "Matematika: kasrlar, foiz, kombinatorika, grafik va diagrammalar — har bir mavzu video dars bilan."}'::jsonb, 1);--> statement-breakpoint
INSERT INTO "lessons" ("course_id", "section", "title", "position") VALUES
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Murakkab shakllarning perimetri va yuzi"}'::jsonb, 0),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "To‘g‘ri burchakli parallelepiped va kub (1-qism)"}'::jsonb, 1),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "To‘g‘ri burchakli parallelepiped va kub (2-qism)"}'::jsonb, 2),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "O‘nli kasrlar va ularni taqqoslash"}'::jsonb, 3),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "O‘nli kasrlarni qo‘shish, ayirish va ularni yaxlitlash"}'::jsonb, 4),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Har xil maxrajli kasrlarni qo‘shish va ayirish"}'::jsonb, 5),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Qism topishga doir masalalar (2-qism)"}'::jsonb, 6),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Foiz (2-qism)"}'::jsonb, 7),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "O‘rta arifmetik qiymat"}'::jsonb, 8),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "To‘plamlar va Venn diagrammasi"}'::jsonb, 9),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Sanashga doir masalalar"}'::jsonb, 10),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Kombinatorika (1-qism)"}'::jsonb, 11),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Kombinatorika (2-qism)"}'::jsonb, 12),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Sonlar o‘qi"}'::jsonb, 13),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Koordinata o‘qlari"}'::jsonb, 14),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Grafiklar"}'::jsonb, 15),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Jadvallar"}'::jsonb, 16),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Diagrammalar"}'::jsonb, 17),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Harakatga doir masalalar"}'::jsonb, 18),
  ((SELECT id FROM courses WHERE slug = 'yosh-iqtidor-3'), NULL, '{"uz": "Sonlarga doir masalalar"}'::jsonb, 19);--> statement-breakpoint
INSERT INTO "courses" ("slug", "title", "description", "position") VALUES ('testlar-toplami', '{"uz": "Testlar to‘plami"}'::jsonb, '{"uz": "Prezident, al-Xorazmiy va ixtisoslashtirilgan maktablar testlari hamda ingliz tili — har bir testning video tahlili."}'::jsonb, 2);--> statement-breakpoint
INSERT INTO "lessons" ("course_id", "section", "title", "position") VALUES
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 1-test"}'::jsonb, 0),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 2-test"}'::jsonb, 1),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 3-test"}'::jsonb, 2),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 4-test"}'::jsonb, 3),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 5-test"}'::jsonb, 4),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 6-test"}'::jsonb, 5),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 7-test"}'::jsonb, 6),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 8-test"}'::jsonb, 7),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 9-test"}'::jsonb, 8),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 10-test"}'::jsonb, 9),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 11-test"}'::jsonb, 10),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 12-test"}'::jsonb, 11),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 13-test"}'::jsonb, 12),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 14-test"}'::jsonb, 13),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 15-test"}'::jsonb, 14),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 16-test"}'::jsonb, 15),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 17-test"}'::jsonb, 16),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 18-test (2022-yil)"}'::jsonb, 17),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 19-test (2023-yil)"}'::jsonb, 18),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Prezident maktabi', '{"uz": "Prezident maktabi 20-test (2024-yil)"}'::jsonb, 19),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 1-test"}'::jsonb, 20),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 2-test"}'::jsonb, 21),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 3-test"}'::jsonb, 22),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 4-test"}'::jsonb, 23),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 5-test"}'::jsonb, 24),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 6-test"}'::jsonb, 25),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 7-test"}'::jsonb, 26),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 8-test"}'::jsonb, 27),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 9-test"}'::jsonb, 28),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'al-Xorazmiy va ixtisoslashtirilgan maktablar', '{"uz": "al-Xorazmiy va ixtisoslashtirilgan maktablar 10-test"}'::jsonb, 29),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 1-test"}'::jsonb, 30),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 2-test"}'::jsonb, 31),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 3-test"}'::jsonb, 32),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 4-test"}'::jsonb, 33),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 5-test"}'::jsonb, 34),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 6-test"}'::jsonb, 35),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 7-test"}'::jsonb, 36),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 8-test"}'::jsonb, 37),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 9-test"}'::jsonb, 38),
  ((SELECT id FROM courses WHERE slug = 'testlar-toplami'), 'Ingliz tili', '{"uz": "Ingliz tili 10-test"}'::jsonb, 39);
