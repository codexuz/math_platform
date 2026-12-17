CREATE TABLE "test_ratings" (
	"user_id" integer NOT NULL,
	"test_id" integer NOT NULL,
	"stars" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "test_ratings_user_id_test_id_pk" PRIMARY KEY("user_id","test_id")
);
--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "exam" SET DEFAULT 'pm';--> statement-breakpoint
ALTER TABLE "topics" ADD COLUMN "exams" text[] DEFAULT '{ms}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "topics" ADD COLUMN "subject" text DEFAULT 'maths' NOT NULL;--> statement-breakpoint
ALTER TABLE "test_ratings" ADD CONSTRAINT "test_ratings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_ratings" ADD CONSTRAINT "test_ratings_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "test_ratings_test_idx" ON "test_ratings" USING btree ("test_id");