import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import { createCaller } from "~/server/api/root";
import { databaseOptions } from "~/server/db/database";
import { gameStorylines, invites, players } from "~/server/db/schema";
import { type MemberRole } from "~/server/domain/group";
import {
  type Profile,
  type ProfileLookup,
} from "~/server/profiles/profile-lookup";

export interface TestApp {
  callerFor(userId: string): ReturnType<typeof createCaller>;
  anonymousCaller(): ReturnType<typeof createCaller>;
  addMember(
    groupId: string,
    member: { userId: string; role: MemberRole },
  ): Promise<void>;
  addLiveInvite(invite: {
    token: string;
    groupId: string;
    playerId: string;
    createdByUserId: string;
  }): Promise<void>;
  forgetStorylines(): Promise<void>;
  reset(): Promise<void>;
}

function stubProfileLookup(profiles: Record<string, Profile>): ProfileLookup {
  return {
    getProfiles(userIds) {
      return Promise.resolve(
        new Map(
          userIds.flatMap((userId) => {
            const profile = profiles[userId];
            return profile ? [[userId, profile] as const] : [];
          }),
        ),
      );
    },
  };
}

export async function createTestApp(
  profiles: Record<string, Profile> = {},
): Promise<TestApp> {
  const client = new PGlite();
  const db = drizzle(client, databaseOptions);
  await migrate(db, { migrationsFolder: "./drizzle" });
  const profileLookup = stubProfileLookup(profiles);

  const callerAs = (userId: string | null) =>
    createCaller({ db, userId, profiles: profileLookup });

  return {
    callerFor: callerAs,
    anonymousCaller: () => callerAs(null),
    async addMember(groupId, { userId, role }) {
      await db.insert(players).values({ groupId, userId, role });
    },
    async addLiveInvite(invite) {
      await db.insert(invites).values(invite);
    },
    async forgetStorylines() {
      await db.delete(gameStorylines);
    },
    async reset() {
      const { rows } = await client.query<{ tablename: string }>(
        "select tablename from pg_tables where schemaname = 'public'",
      );
      if (rows.length === 0) return;
      const tableList = rows.map((row) => `"${row.tablename}"`).join(", ");
      await db.execute(sql.raw(`truncate ${tableList} cascade`));
    },
  };
}
