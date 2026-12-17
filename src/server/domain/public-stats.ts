import { count, eq } from "drizzle-orm";

import { isGuest } from "~/lib/player-identity";
import { type Database } from "~/server/db/database";
import { games, groups } from "~/server/db/schema";
import { isMemberOf } from "~/server/domain/group";
import { type LeaderboardEntry, leaderboardOf } from "~/server/domain/stats";
import { type ProfileLookup } from "~/server/profiles/profile-lookup";

export interface MemberOfGroup {
  state: "member";
  groupId: string;
}

export interface PublicLeaderboard {
  state: "public";
  groupName: string;
  games: number;
  entries: LeaderboardEntry[];
}

export type PublicStatsView = MemberOfGroup | PublicLeaderboard;

async function groupBySlug(db: Database, slug: string) {
  const [group] = await db
    .select()
    .from(groups)
    .where(eq(groups.publicSlug, slug));
  return group ?? null;
}

async function countGamesOf(db: Database, groupId: string) {
  const [counted] = await db
    .select({ games: count() })
    .from(games)
    .where(eq(games.groupId, groupId));
  return counted?.games ?? 0;
}

function withRolesHidden(entry: LeaderboardEntry): LeaderboardEntry {
  return {
    ...entry,
    player: {
      ...entry.player,
      role: isGuest(entry.player) ? "guest" : "member",
    },
  };
}

export async function publicStatsOf(
  db: Database,
  profiles: ProfileLookup,
  { slug, userId }: { slug: string; userId: string | null },
): Promise<PublicStatsView | null> {
  const group = await groupBySlug(db, slug);
  if (!group) return null;
  if (userId !== null && (await isMemberOf(db, group.id, userId))) {
    return { state: "member", groupId: group.id };
  }

  return {
    state: "public",
    groupName: group.name,
    games: await countGamesOf(db, group.id),
    entries: (await leaderboardOf(db, profiles, group)).map(withRolesHidden),
  };
}
