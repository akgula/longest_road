import { randomBytes } from "node:crypto";

import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { GROUP_NAME_MAX_LENGTH } from "~/lib/group-rules";
import { type Database } from "~/server/db/database";
import { groups, type memberRole, players } from "~/server/db/schema";

const PUBLIC_SLUG_BYTES = 16;

export const groupName = z.string().trim().min(1).max(GROUP_NAME_MAX_LENGTH);

export type Group = typeof groups.$inferSelect;

export type MemberRole = (typeof memberRole.enumValues)[number];

export type GroupRole = "owner" | MemberRole;

export function isOwnerOf(group: Pick<Group, "ownerUserId">, userId: string) {
  return group.ownerUserId === userId;
}

export function isAdminRole(role: GroupRole) {
  return role !== "member";
}

export function roleIn(
  group: Pick<Group, "ownerUserId">,
  member: { userId: string; role: MemberRole },
): GroupRole {
  return isOwnerOf(group, member.userId) ? "owner" : member.role;
}

function generatePublicSlug() {
  return randomBytes(PUBLIC_SLUG_BYTES).toString("base64url");
}

export async function createGroup(
  db: Database,
  { name, ownerUserId }: { name: string; ownerUserId: string },
) {
  return db.transaction(async (tx) => {
    const [group] = await tx
      .insert(groups)
      .values({ name, ownerUserId, publicSlug: generatePublicSlug() })
      .returning();
    if (!group) throw new Error("Inserting a Group returned no row");

    await tx
      .insert(players)
      .values({ groupId: group.id, userId: ownerUserId, role: "admin" });

    return group;
  });
}

export async function listGroupsOf(db: Database, userId: string) {
  const rows = await db
    .select({
      id: groups.id,
      name: groups.name,
      ownerUserId: groups.ownerUserId,
    })
    .from(players)
    .innerJoin(groups, eq(groups.id, players.groupId))
    .where(eq(players.userId, userId))
    .orderBy(asc(groups.name), asc(groups.createdAt));

  return rows.map((group) => ({
    id: group.id,
    name: group.name,
    isOwner: isOwnerOf(group, userId),
  }));
}

export async function renameGroup(
  db: Database,
  { groupId, name }: { groupId: string; name: string },
) {
  await db.update(groups).set({ name }).where(eq(groups.id, groupId));
}

export async function isMemberOf(
  db: Database,
  groupId: string,
  userId: string,
) {
  const [membership] = await db
    .select({ id: players.id })
    .from(players)
    .where(and(eq(players.groupId, groupId), eq(players.userId, userId)));
  return membership !== undefined;
}
