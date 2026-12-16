import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { MAX_FINAL_SCORE, MAX_PLAYERS, MIN_PLAYERS } from "~/lib/game-rules";
import { type Database } from "~/server/db/database";
import { gamePlayers, games, players } from "~/server/db/schema";
import { type Group } from "~/server/domain/group";
import { type DisplayedPlayer, listPlayersOf } from "~/server/domain/player";
import { RuleViolation } from "~/server/domain/rule-violation";
import { type ProfileLookup } from "~/server/profiles/profile-lookup";

const EARLIEST_UTC_OFFSET_HOURS = 14;

export function latestPlayableDate(now = new Date()) {
  const aheadOfUtc = now.getTime() + EARLIEST_UTC_OFFSET_HOURS * 60 * 60 * 1000;
  return new Date(aheadOfUtc).toISOString().slice(0, 10);
}

export const gameRecord = z
  .object({
    playedOn: z
      .string()
      .date()
      .refine((date) => date <= latestPlayableDate(), {
        message: "A Game can't be played in the future.",
      }),
    players: z
      .array(
        z.object({
          playerId: z.string().uuid(),
          finalScore: z.number().int().min(0).max(MAX_FINAL_SCORE).nullable(),
        }),
      )
      .min(MIN_PLAYERS)
      .max(MAX_PLAYERS)
      .refine(
        (lineUp) =>
          new Set(lineUp.map((player) => player.playerId)).size ===
          lineUp.length,
        { message: "Each Player can play only once in a Game." },
      ),
    winnerId: z.string().uuid(),
  })
  .refine(
    (game) => game.players.some((player) => player.playerId === game.winnerId),
    { message: "The Winner must be one of the Players.", path: ["winnerId"] },
  );

export type GameRecord = z.infer<typeof gameRecord>;

export interface GamePlayer extends DisplayedPlayer {
  finalScore: number | null;
  isWinner: boolean;
}

export interface RecordedGame {
  id: string;
  playedOn: string;
  players: GamePlayer[];
}

export async function recordGame(
  db: Database,
  {
    groupId,
    recordedByUserId,
    game,
  }: { groupId: string; recordedByUserId: string; game: GameRecord },
) {
  return db.transaction(async (tx) => {
    const playerIds = game.players.map((player) => player.playerId);
    const inGroup = await tx
      .select({ id: players.id })
      .from(players)
      .where(and(eq(players.groupId, groupId), inArray(players.id, playerIds)));
    if (inGroup.length !== playerIds.length) {
      throw new RuleViolation("Every Player must belong to the Game's Group.");
    }

    const [recorded] = await tx
      .insert(games)
      .values({
        groupId,
        playedOn: game.playedOn,
        winnerPlayerId: game.winnerId,
        recordedByUserId,
      })
      .returning();
    if (!recorded) throw new Error("Inserting a Game returned no row");

    await tx.insert(gamePlayers).values(
      game.players.map(({ playerId, finalScore }) => ({
        gameId: recorded.id,
        playerId,
        finalScore,
      })),
    );

    return recorded;
  });
}

function byStanding(a: GamePlayer, b: GamePlayer) {
  return (
    Number(b.isWinner) - Number(a.isWinner) ||
    (b.finalScore ?? -1) - (a.finalScore ?? -1) ||
    a.name.localeCompare(b.name)
  );
}

export async function listGamesOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
): Promise<RecordedGame[]> {
  const gameRows = await db
    .select()
    .from(games)
    .where(eq(games.groupId, group.id))
    .orderBy(desc(games.playedOn), desc(games.createdAt), desc(games.id));
  if (gameRows.length === 0) return [];

  const participationRows = await db
    .select()
    .from(gamePlayers)
    .where(
      inArray(
        gamePlayers.gameId,
        gameRows.map((game) => game.id),
      ),
    );
  const playersById = new Map(
    (await listPlayersOf(db, profiles, group)).map((player) => [
      player.id,
      player,
    ]),
  );

  return gameRows.map((game) => ({
    id: game.id,
    playedOn: game.playedOn,
    players: participationRows
      .filter((row) => row.gameId === game.id)
      .flatMap((row) => {
        const player = playersById.get(row.playerId);
        if (!player) return [];
        return [
          {
            ...player,
            finalScore: row.finalScore,
            isWinner: row.playerId === game.winnerPlayerId,
          },
        ];
      })
      .sort(byStanding),
  }));
}
