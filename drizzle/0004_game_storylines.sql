CREATE TABLE "game_storyline" (
	"game_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"kind" text NOT NULL,
	"player_id" uuid,
	"count" integer,
	CONSTRAINT "game_storyline_game_id_position_pk" PRIMARY KEY("game_id","position")
);
--> statement-breakpoint
ALTER TABLE "game_storyline" ADD CONSTRAINT "game_storyline_game_id_game_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."game"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_storyline" ADD CONSTRAINT "game_storyline_player_id_player_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."player"("id") ON DELETE no action ON UPDATE no action;