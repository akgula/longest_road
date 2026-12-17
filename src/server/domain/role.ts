import { and, eq, isNotNull, ne } from "drizzle-orm";

import { type PlayerIdentity } from "~/lib/player-identity";
import { type Database } from "~/server/db/database";
import { type memberRole, players } from "~/server/db/schema";
import { type Group, type GroupRole } from "~/server/domain/group";
import { RuleViolation } from "~/server/domain/rule-violation";

export type ChangeableRole = (typeof memberRole.enumValues)[number];

export function canChangeRole(viewerRole: GroupRole, player: PlayerIdentity) {
  return (
    viewerRole === "owner" &&
    (player.role === "admin" || player.role === "member")
  );
}

export async function changeRole(
  db: Database,
  group: Pick<Group, "id" | "ownerUserId">,
  { playerId, role }: { playerId: string; role: ChangeableRole },
) {
  const [changed] = await db
    .update(players)
    .set({ role })
    .where(
      and(
        eq(players.id, playerId),
        eq(players.groupId, group.id),
        isNotNull(players.userId),
        ne(players.userId, group.ownerUserId),
      ),
    )
    .returning({ id: players.id });
  if (!changed)
    throw new RuleViolation(
      "Only a Member of the Group other than the Owner can change role.",
    );
}
