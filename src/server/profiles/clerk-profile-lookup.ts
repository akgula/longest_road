import "server-only";

import { clerkClient, type User } from "@clerk/nextjs/server";

import {
  type Profile,
  type ProfileLookup,
  UNNAMED_PLAYER,
  withProfileCache,
} from "./profile-lookup";

const CLERK_USER_LIST_PAGE_LIMIT = 500;
const PROFILE_CACHE_TTL_MS = 5 * 60 * 1000;

function toProfile(user: User): Profile {
  return {
    name: user.fullName ?? user.username ?? UNNAMED_PLAYER,
    imageUrl: user.imageUrl,
  };
}

const clerkProfileSource: ProfileLookup = {
  async getProfiles(userIds) {
    const client = await clerkClient();
    const profiles = new Map<string, Profile>();

    for (
      let start = 0;
      start < userIds.length;
      start += CLERK_USER_LIST_PAGE_LIMIT
    ) {
      const batch = userIds.slice(start, start + CLERK_USER_LIST_PAGE_LIMIT);
      const { data } = await client.users.getUserListWithoutCount({
        userId: [...batch],
        limit: batch.length,
      });
      for (const user of data) profiles.set(user.id, toProfile(user));
    }

    return profiles;
  },
};

export const clerkProfileLookup = withProfileCache(
  clerkProfileSource,
  PROFILE_CACHE_TTL_MS,
);
