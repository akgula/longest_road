import {
  ListIcon,
  SwordsIcon,
  TrophyIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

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
