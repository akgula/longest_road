import { and, asc, count, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { membersThenGuests, type PlayerIdentity } from "~/lib/player-identity";
import { GUEST_NAME_MAX_LENGTH } from "~/lib/player-rules";
import { type Database } from "~/server/db/database";
import { players } from "~/server/db/schema";
import { type Group, roleIn } from "~/server/domain/group";
import {
  type ProfileLookup,
  UNNAMED_PLAYER,
} from "~/server/profiles/profile-lookup";

export const guestName = z.string().trim().min(1).max(GUEST_NAME_MAX_LENGTH);

export interface DisplayedPlayer extends PlayerIdentity {
  id: string;
}

export function displayedGuest(guest: {
  id: string;
  guestName: string | null;
}): DisplayedPlayer {
  return {
    id: guest.id,
    name: guest.guestName ?? UNNAMED_PLAYER,
    imageUrl: null,
    role: "guest",
  };
}

export async function listPlayersOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
): Promise<DisplayedPlayer[]> {
  const rows = await db
    .select()
    .from(players)
    .where(eq(players.groupId, group.id))
    .orderBy(asc(players.createdAt), asc(players.id));

  const memberUserIds = rows.flatMap((row) => (row.userId ? [row.userId] : []));
  const profilesByUserId = await profiles.getProfiles(memberUserIds);

  const listed: DisplayedPlayer[] = rows.map((row) => {
    if (row.userId === null || row.role === null) return displayedGuest(row);

    const profile = profilesByUserId.get(row.userId);
    return {
      id: row.id,
      name: profile?.name ?? row.guestName ?? UNNAMED_PLAYER,
      imageUrl: profile?.imageUrl ?? null,
      role: roleIn(group, { userId: row.userId, role: row.role }),
    };
  });
  return listed.sort(membersThenGuests);
}

export async function arePlayersOf(
  db: Database,
  groupId: string,
  playerIds: readonly string[],
) {
  const [found] = await db
    .select({ count: count() })
    .from(players)
    .where(
      and(eq(players.groupId, groupId), inArray(players.id, [...playerIds])),
    );
  return found?.count === new Set(playerIds).size;
}

export async function createGuest(
  db: Database,
  { groupId, name }: { groupId: string; name: string },
): Promise<DisplayedPlayer> {
  const [guest] = await db
    .insert(players)
    .values({ groupId, guestName: name })
    .returning({ id: players.id });
  if (!guest) throw new Error("Inserting a Guest returned no row");
  return displayedGuest({ id: guest.id, guestName: name });
}
