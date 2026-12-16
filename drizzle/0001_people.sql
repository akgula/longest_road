CREATE TABLE "person" (
	"user_id" text PRIMARY KEY NOT NULL,
	"last_visited_group_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "person" ADD CONSTRAINT "person_last_visited_group_id_group_id_fk" FOREIGN KEY ("last_visited_group_id") REFERENCES "public"."group"("id") ON DELETE set null ON UPDATE no action;