import {
  groupPath,
  headToHeadPath,
  isGroupSegment,
  playerPath,
  type GroupSegment,
  type PlayerPageOrigin,
} from "~/components/app/group-tabs";
import {
  type HeadToHeadPicks,
  type HeadToHeadSearch,
} from "~/lib/head-to-head";
import { type GameRef } from "~/server/domain/game";

export type GamePageOrigin =
  | { from: "games" }
  | { from: "players"; playerId: string; playerFrom: PlayerPageOrigin }
  | { from: "head-to-head"; pair: HeadToHeadPicks };

export const GAMES_ORIGIN: GamePageOrigin = { from: "games" };

export interface GamePageSearch extends HeadToHeadSearch {
  from?: string | string[];
  player?: string | string[];
  via?: string | string[];
}

function single(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export function gamePageOrigin(search: GamePageSearch): GamePageOrigin {
  const from = single(search.from);
  const playerId = single(search.player);
  if (from === "players" && playerId) {
    return {
      from,
      playerId,
      playerFrom:
        single(search.via) === "leaderboard" ? "leaderboard" : "players",
    };
  }
  if (from === "head-to-head") {
    return {
      from,
      pair: {
        first: single(search.a) ?? null,
        second: single(search.b) ?? null,
      },
    };
  }
  return GAMES_ORIGIN;
}

interface OriginRoute {
  query: Record<string, string>;
  backPath: string;
}

function routeOf(groupId: string, origin: GamePageOrigin): OriginRoute {
  switch (origin.from) {
    case "games":
      return { query: {}, backPath: groupPath(groupId, "games") };
    case "players":
      return {
        query: { player: origin.playerId, via: origin.playerFrom },
        backPath: playerPath(groupId, origin.playerId, origin.playerFrom),
      };
    case "head-to-head":
      return {
        query: {
          ...(origin.pair.first ? { a: origin.pair.first } : {}),
          ...(origin.pair.second ? { b: origin.pair.second } : {}),
        },
        backPath: headToHeadPath(groupId, origin.pair),
      };
  }
}

function gamePagePath(
  { groupId, gameId }: GameRef,
  subPage: "" | "/edit",
  origin: GamePageOrigin,
) {
  const query = new URLSearchParams({
    from: origin.from,
    ...routeOf(groupId, origin).query,
  });
  return `${groupPath(groupId, "games")}/${gameId}${subPage}?${query.toString()}`;
}

export function gamePath(game: GameRef, origin: GamePageOrigin) {
  return gamePagePath(game, "", origin);
}

export function editGamePath(game: GameRef, origin: GamePageOrigin) {
  return gamePagePath(game, "/edit", origin);
}

export function gameOriginPath(groupId: string, origin: GamePageOrigin) {
  return routeOf(groupId, origin).backPath;
}

export function litTab(
  segments: readonly string[],
  search: URLSearchParams,
): GroupSegment | undefined {
  const [segment, gameId] = segments;
  if (segment === undefined || !isGroupSegment(segment)) return undefined;
  if (segment !== "games" || gameId === undefined) return segment;
  return gamePageOrigin({
    from: search.get("from") ?? undefined,
    player: search.get("player") ?? undefined,
  }).from;
}
