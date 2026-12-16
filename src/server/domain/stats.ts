import { and, eq, sql } from "drizzle-orm";

import { type Database } from "~/server/db/database";
import { gamePlayers, games } from "~/server/db/schema";
import { type RecordedGame } from "~/server/domain/game";
import { type Group } from "~/server/domain/group";
import { type DisplayedPlayer, listPlayersOf } from "~/server/domain/player";
import { type ProfileLookup } from "~/server/profiles/profile-lookup";

export interface PlayerStats {
  wins: number;
  games: number;
  winRate: number | null;
}

export interface PlayerSummary extends PlayerStats {
  player: DisplayedPlayer;
  victories: RecordedGame[];
}

export interface Standing extends PlayerStats {
  rank: number;
  player: DisplayedPlayer;
}

async function countGamesAndWins(
  db: Database,
  groupId: string,
  playerId?: string,
) {
  return db
    .select({
      playerId: gamePlayers.playerId,
      games: sql<number>`count(*)`.mapWith(Number),
      wins: sql<number>`count(*) filter (where ${games.winnerPlayerId} = ${gamePlayers.playerId})`.mapWith(
        Number,
      ),
    })
    .from(gamePlayers)
    .innerJoin(games, eq(games.id, gamePlayers.gameId))
    .where(
      and(
        eq(games.groupId, groupId),
        playerId === undefined ? undefined : eq(gamePlayers.playerId, playerId),
      ),
    )
    .groupBy(gamePlayers.playerId);
}

function statsFrom(counts: { wins: number; games: number }): PlayerStats {
  return {
    wins: counts.wins,
    games: counts.games,
    winRate: counts.games === 0 ? null : counts.wins / counts.games,
  };
}

function compareStandingOf(
  a: { wins: number; games: number },
  b: { wins: number; games: number },
) {
  return b.wins - a.wins || b.wins * a.games - a.wins * b.games;
}

export async function leaderboardOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
): Promise<Standing[]> {
  const counts = await countGamesAndWins(db, group.id);
  const playersById = new Map(
    (await listPlayersOf(db, profiles, group)).map((player) => [
      player.id,
      player,
    ]),
  );

  const ordered = counts
    .flatMap((row) => {
      const player = playersById.get(row.playerId);
      return player ? [{ player, ...statsFrom(row) }] : [];
    })
    .sort(
      (a, b) =>
        compareStandingOf(a, b) || a.player.name.localeCompare(b.player.name),
    );

  return ordered.map((standing, index) => {
    const firstEqual = ordered.findIndex(
      (other) => compareStandingOf(other, standing) === 0,
    );
    return { ...standing, rank: (firstEqual === -1 ? index : firstEqual) + 1 };
  });
}

export async function playerStatsOf(
  db: Database,
  groupId: string,
  playerId: string,
): Promise<PlayerStats> {
  const [counts] = await countGamesAndWins(db, groupId, playerId);
  return statsFrom(counts ?? { wins: 0, games: 0 });
}
