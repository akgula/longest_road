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
import { rankStandings, type RankedGame } from "~/server/domain/ranking";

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

interface CollectedGame extends RankedGame {
  playerIds: string[];
}

async function rankedGamesOf(
  db: Database,
  groupId: string,
): Promise<RankedGame[]> {
  const rows = await db
    .select({
      gameId: games.id,
      playerId: gamePlayers.playerId,
      winnerPlayerId: games.winnerPlayerId,
      playedOn: games.playedOn,
      createdAt: games.createdAt,
    })
    .from(gamePlayers)
    .innerJoin(games, eq(games.id, gamePlayers.gameId))
    .where(eq(games.groupId, groupId));

  const byGame = new Map<string, CollectedGame>();
  for (const { gameId, playerId, ...game } of rows) {
    const found = byGame.get(gameId);
    if (found) found.playerIds.push(playerId);
    else byGame.set(gameId, { ...game, playerIds: [playerId] });
  }
  return [...byGame.values()];
}

function standingsFrom(
  rankedGames: readonly RankedGame[],
  players: readonly DisplayedPlayer[],
) {
  return players.flatMap((player) => {
    const played = rankedGames.filter((game) =>
      game.playerIds.includes(player.id),
    );
    if (played.length === 0) return [];
    const wins = played.filter(
      (game) => game.winnerPlayerId === player.id,
    ).length;
    return [
      {
        playerId: player.id,
        name: player.name,
        player,
        ...statsFrom({ wins, games: played.length }),
      },
    ];
  });
}

export async function leaderboardOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
): Promise<LeaderboardEntry[]> {
  const rankedGames = await rankedGamesOf(db, group.id);
  const players = await listPlayersOf(db, profiles, group);

  return rankStandings(standingsFrom(rankedGames, players), rankedGames).map(
    ({ player, wins, games: played, winRate }, index) => ({
      rank: index + 1,
      player,
      wins,
      games: played,
      winRate,
    }),
  );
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
