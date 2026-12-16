import { and, eq } from "drizzle-orm";

import { type Database } from "~/server/db/database";
import { people, players } from "~/server/db/schema";
import { createGroup, listGroupsOf } from "~/server/domain/group";

export const DEFAULT_GROUP_NAME = "Sunday Catan";

function createDefaultGroup(db: Database, userId: string) {
  return createGroup(db, { name: DEFAULT_GROUP_NAME, ownerUserId: userId });
}

async function welcome(db: Database, userId: string) {
  await db.transaction(async (tx) => {
    const [newcomer] = await tx
      .insert(people)
      .values({ userId })
      .onConflictDoNothing()
      .returning();
    if (!newcomer) return;

    await createDefaultGroup(tx, userId);
  });
}

export async function landingGroupOf(db: Database, userId: string) {
  await welcome(db, userId);

  const [lastVisited] = await db
    .select({ groupId: players.groupId })
    .from(people)
    .innerJoin(
      players,
      and(
        eq(players.groupId, people.lastVisitedGroupId),
        eq(players.userId, people.userId),
      ),
    )
    .where(eq(people.userId, userId));
  if (lastVisited) return lastVisited.groupId;

  const [first] = await listGroupsOf(db, userId);
  if (first) return first.id;

  const group = await createDefaultGroup(db, userId);
  return group.id;
}

export async function recordVisit(
  db: Database,
  { userId, groupId }: { userId: string; groupId: string },
) {
  await welcome(db, userId);
  await db
    .update(people)
    .set({ lastVisitedGroupId: groupId })
    .where(eq(people.userId, userId));
}
