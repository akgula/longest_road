import {
  ListIcon,
  SwordsIcon,
  TrophyIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

export interface GroupTab {
  segment: string;
  label: string;
  icon: LucideIcon;
}

export const GROUP_TABS: readonly GroupTab[] = [
  { segment: "games", label: "Games", icon: ListIcon },
  { segment: "leaderboard", label: "Leaderboard", icon: TrophyIcon },
  { segment: "head-to-head", label: "Head-to-Head", icon: SwordsIcon },
  { segment: "players", label: "Players", icon: UsersIcon },
];

export const RECORD_GAME_SEGMENT = "record";

export function groupPath(groupId: string, segment: string) {
  return `/groups/${groupId}/${segment}`;
}
