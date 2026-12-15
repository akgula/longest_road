import { asc, eq } from "drizzle-orm";

import { type Database } from "~/server/db/database";
import { players } from "~/server/db/schema";
import { type ProfileLookup } from "~/server/profiles/profile-lookup";

const UNKNOWN_PROFILE_NAME = "Unknown player";

export type PlayerStanding = "owner" | "admin" | "member" | "guest";

export interface DisplayedPlayer {
  id: string;
  name: string;
  imageUrl: string | null;
  role: PlayerStanding;
}

export async function listPlayersOf(
  db: Database,
  profiles: ProfileLookup,
  group: { id: string; ownerUserId: string },
): Promise<DisplayedPlayer[]> {
  const rows = await db
    .select()
    .from(players)
    .where(eq(players.groupId, group.id))
    .orderBy(asc(players.createdAt), asc(players.id));

  const memberUserIds = rows.flatMap((row) => (row.userId ? [row.userId] : []));
  const profilesByUserId = await profiles.getProfiles(memberUserIds);

  return rows.map((row) => {
    if (row.userId === null || row.role === null) {
      return {
        id: row.id,
        name: row.guestName ?? UNKNOWN_PROFILE_NAME,
        imageUrl: null,
        role: "guest",
      };
    }

    const profile = profilesByUserId.get(row.userId);
    return {
      id: row.id,
      name: profile?.name ?? row.guestName ?? UNKNOWN_PROFILE_NAME,
      imageUrl: profile?.imageUrl ?? null,
      role: row.userId === group.ownerUserId ? "owner" : row.role,
    };
  });
}
