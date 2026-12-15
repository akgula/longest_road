CREATE TYPE "public"."member_role" AS ENUM('admin', 'member');--> statement-breakpoint
CREATE TABLE "group" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"owner_user_id" text NOT NULL,
	"public_slug" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "group_publicSlug_unique" UNIQUE("public_slug")
);
--> statement-breakpoint
CREATE TABLE "player" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"user_id" text,
	"guest_name" text,
	"role" "member_role",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "player_group_user_unique" UNIQUE("group_id","user_id"),
	CONSTRAINT "player_is_guest_or_member" CHECK (("player"."user_id" is null and "player"."role" is null and "player"."guest_name" is not null) or ("player"."user_id" is not null and "player"."role" is not null))
);
--> statement-breakpoint
ALTER TABLE "player" ADD CONSTRAINT "player_group_id_group_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."group"("id") ON DELETE cascade ON UPDATE no action;