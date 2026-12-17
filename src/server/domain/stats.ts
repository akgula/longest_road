import { and, eq, inArray, sql } from "drizzle-orm";

import { type Database } from "~/server/db/database";
import { gamePlayers, games } from "~/server/db/schema";
import {
  listGamesOf,
  type RecordedGame,
  sharedGameIds,
} from "~/server/domain/game";
import { type Group } from "~/server/domain/group";
import { type PlayerPair } from "~/lib/head-to-head";
import {
  arePlayersOf,
  type DisplayedPlayer,
  listPlayersOf,
} from "~/server/domain/player";
import { type ProfileLookup } from "~/server/profiles/profile-lookup";

export interface GameCounts {
  wins: number;
  games: number;
}

export interface PlayerStats extends GameCounts {
  winRate: number | null;
}

export interface PlayerSummary extends PlayerStats {
  player: DisplayedPlayer;
  victories: RecordedGame[];
}

export interface LeaderboardEntry extends PlayerStats {
  rank: number;
  player: DisplayedPlayer;
}

export interface HeadToHeadRecord {
  wins: number;
  losses: number;
  draws: number;
  sharedGames: RecordedGame[];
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

export async function gameCountsOf(
  db: Database,
  groupId: string,
  playerId: string,
): Promise<GameCounts> {
  const [counts] = await countGamesAndWins(db, groupId, playerId);
  return { wins: counts?.wins ?? 0, games: counts?.games ?? 0 };
}

function statsFrom(counts: GameCounts): PlayerStats {
  return {
    wins: counts.wins,
    games: counts.games,
    winRate: counts.games === 0 ? null : counts.wins / counts.games,
  };
}

function byWinsThenWinRate(a: GameCounts, b: GameCounts) {
  return b.wins - a.wins || b.wins * a.games - a.wins * b.games;
}

export async function leaderboardOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
): Promise<LeaderboardEntry[]> {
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
        byWinsThenWinRate(a, b) || a.player.name.localeCompare(b.player.name),
    );

  return ordered.map((entry, index) => {
    const firstEqual = ordered.findIndex(
      (other) => byWinsThenWinRate(other, entry) === 0,
    );
    return { ...entry, rank: (firstEqual === -1 ? index : firstEqual) + 1 };
  });
}

export async function playerSummaryOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
  playerId: string,
): Promise<PlayerSummary | null> {
  const player = (await listPlayersOf(db, profiles, group)).find(
    (candidate) => candidate.id === playerId,
  );
  if (!player) return null;

  return {
    player,
    ...statsFrom(await gameCountsOf(db, group.id, player.id)),
    victories: await listGamesOf(db, profiles, group, { wonBy: player.id }),
  };
}

export async function headToHeadOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
  pair: PlayerPair,
): Promise<HeadToHeadRecord | null> {
  if (!(await arePlayersOf(db, group.id, pair))) return null;
  const [firstPlayerId, secondPlayerId] = pair;

  const [counts] = await db
    .select({
      wins: sql<number>`count(*) filter (where ${games.winnerPlayerId} = ${firstPlayerId})`.mapWith(
        Number,
      ),
      losses:
        sql<number>`count(*) filter (where ${games.winnerPlayerId} = ${secondPlayerId})`.mapWith(
          Number,
        ),
      draws:
        sql<number>`count(*) filter (where ${games.winnerPlayerId} not in (${firstPlayerId}, ${secondPlayerId}))`.mapWith(
          Number,
        ),
    })
    .from(games)
    .where(
      and(
        eq(games.groupId, group.id),
        inArray(games.id, sharedGameIds(db, pair)),
      ),
    );

  return {
    wins: counts?.wins ?? 0,
    losses: counts?.losses ?? 0,
    draws: counts?.draws ?? 0,
    sharedGames: await listGamesOf(db, profiles, group, { sharedBy: pair }),
  };
}
