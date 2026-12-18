import {
  ListIcon,
  SwordsIcon,
  TrophyIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { type HeadToHeadPicks } from "~/lib/head-to-head";

export type GroupSegment =
  "games" | "leaderboard" | "head-to-head" | "players" | "record";

export interface GroupTab {
  segment: GroupSegment;
  label: string;
  icon: LucideIcon;
}

export const GROUP_TABS: readonly GroupTab[] = [
  { segment: "leaderboard", label: "Leaderboard", icon: TrophyIcon },
  { segment: "games", label: "Games", icon: ListIcon },
  { segment: "head-to-head", label: "Head-to-Head", icon: SwordsIcon },
  { segment: "players", label: "Players", icon: UsersIcon },
];

export function tabLabel(segment: GroupSegment) {
  return GROUP_TABS.find((tab) => tab.segment === segment)?.label ?? segment;
}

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
