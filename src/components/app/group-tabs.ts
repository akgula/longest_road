import {
  ListIcon,
  PlusIcon,
  SwordsIcon,
  TrophyIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { type HeadToHeadPicks } from "~/lib/head-to-head";

const GROUP_SEGMENTS = [
  "games",
  "leaderboard",
  "head-to-head",
  "players",
  "record",
] as const;

export type GroupSegment = (typeof GROUP_SEGMENTS)[number];

export function isGroupSegment(segment: string): segment is GroupSegment {
  return GROUP_SEGMENTS.some((known) => known === segment);
}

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

export const LEADERBOARD_SEGMENT: GroupSegment = "leaderboard";

export const RECORD_GAME_TAB: GroupTab = {
  segment: "record",
  label: "Record Game",
  icon: PlusIcon,
};

export const RECORD_GAME_SEGMENT = RECORD_GAME_TAB.segment;

export function tabLabel(segment: GroupSegment) {
  return (
    [...GROUP_TABS, RECORD_GAME_TAB].find((tab) => tab.segment === segment)
      ?.label ?? segment
  );
}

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
