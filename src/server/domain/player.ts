import { asc, eq } from "drizzle-orm";

import { type Database } from "~/server/db/database";
import { players } from "~/server/db/schema";
import { isOwnerOf } from "~/server/domain/group";
import {
  type ProfileLookup,
  UNNAMED_PLAYER,
} from "~/server/profiles/profile-lookup";

export type PlayerRole = "owner" | "admin" | "member" | "guest";

export interface DisplayedPlayer {
  id: string;
  name: string;
  imageUrl: string | null;
  role: PlayerRole;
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
        name: row.guestName ?? UNNAMED_PLAYER,
        imageUrl: null,
        role: "guest",
      };
    }

    const profile = profilesByUserId.get(row.userId);
    return {
      id: row.id,
      name: profile?.name ?? row.guestName ?? UNNAMED_PLAYER,
      imageUrl: profile?.imageUrl ?? null,
      role: isOwnerOf(group, row.userId) ? "owner" : row.role,
    };
  });
}
