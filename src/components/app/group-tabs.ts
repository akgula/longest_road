import {
  ListIcon,
  SwordsIcon,
  TrophyIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import {
  type HeadToHeadPicks,
  type HeadToHeadSearch,
} from "~/lib/head-to-head";

export type GroupSegment =
  "games" | "leaderboard" | "head-to-head" | "players" | "record";

export interface GroupTab {
  segment: GroupSegment;
  label: string;
  icon: LucideIcon;
}

export const GROUP_TABS: readonly GroupTab[] = [
  { segment: "games", label: "Games", icon: ListIcon },
  { segment: "leaderboard", label: "Leaderboard", icon: TrophyIcon },
  { segment: "head-to-head", label: "Head-to-Head", icon: SwordsIcon },
  { segment: "players", label: "Players", icon: UsersIcon },
];

export const RECORD_GAME_SEGMENT: GroupSegment = "record";

export interface CurrentGroup {
  id: string;
  name: string;
}

export interface SwitcherGroup extends CurrentGroup {
  canRename: boolean;
}

export function groupPath(groupId: string, segment: GroupSegment) {
  return `/groups/${groupId}/${segment}`;
}

export type PlayerPageOrigin = "leaderboard" | "players";

export function playerPath(
  groupId: string,
  playerId: string,
  from: PlayerPageOrigin,
) {
  return `${groupPath(groupId, "players")}/${playerId}?from=${from}`;
}

export function headToHeadPath(groupId: string, pair: HeadToHeadPicks) {
  const query = new URLSearchParams();
  if (pair.first || pair.second) query.set("a", pair.first ?? "");
  if (pair.second) query.set("b", pair.second);
  const search = query.toString();
  return `${groupPath(groupId, "head-to-head")}${search ? `?${search}` : ""}`;
}

export type GamePageOrigin =
  | { from: "games" }
  | { from: "players"; playerId: string; playerFrom: PlayerPageOrigin }
  | { from: "head-to-head"; pair: HeadToHeadPicks };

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
  return { from: "games" };
}

function gameOriginQuery(origin: GamePageOrigin) {
  const query = new URLSearchParams({ from: origin.from });
  if (origin.from === "players") {
    query.set("player", origin.playerId);
    query.set("via", origin.playerFrom);
  }
  if (origin.from === "head-to-head") {
    if (origin.pair.first) query.set("a", origin.pair.first);
    if (origin.pair.second) query.set("b", origin.pair.second);
  }
  return query.toString();
}

export function gamePath(
  groupId: string,
  gameId: string,
  origin: GamePageOrigin,
) {
  return gamePagePath(groupId, gameId, "", origin);
}

function gamePagePath(
  groupId: string,
  gameId: string,
  subPage: "" | "/edit",
  origin: GamePageOrigin,
) {
  return `${groupPath(groupId, "games")}/${gameId}${subPage}?${gameOriginQuery(origin)}`;
}

export function editGamePath(
  groupId: string,
  gameId: string,
  origin: GamePageOrigin,
) {
  return gamePagePath(groupId, gameId, "/edit", origin);
}

export function gameOriginPath(groupId: string, origin: GamePageOrigin) {
  if (origin.from === "players") {
    return playerPath(groupId, origin.playerId, origin.playerFrom);
  }
  if (origin.from === "head-to-head") {
    return headToHeadPath(groupId, origin.pair);
  }
  return groupPath(groupId, "games");
}

export function litTab(
  segments: readonly string[],
  search: URLSearchParams,
): string | undefined {
  const [segment, gameId] = segments;
  if (segment !== "games" || gameId === undefined) return segment;
  return gamePageOrigin({
    from: search.get("from") ?? undefined,
    player: search.get("player") ?? undefined,
  }).from;
}
