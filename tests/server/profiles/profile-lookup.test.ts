import { beforeEach, describe, expect, it } from "vitest";

import {
  type Profile,
  type ProfileLookup,
  withProfileCache,
} from "~/server/profiles/profile-lookup";

const ana: Profile = {
  name: "Ana Santos",
  imageUrl: "https://img.clerk.com/ana",
};
const ben: Profile = {
  name: "Ben Okafor",
  imageUrl: "https://img.clerk.com/ben",
};
const TTL_MS = 5 * 60 * 1000;

function countingSource(profiles: Record<string, Profile>) {
  const requests: string[][] = [];
  const source: ProfileLookup = {
    getProfiles(userIds) {
      requests.push([...userIds]);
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
  return { source, requests };
}

describe("Profile cache", () => {
  let clock: number;
  const now = () => clock;

  beforeEach(() => {
    clock = 0;
  });

  it("asks the source only for Profiles it has not seen within the TTL", async () => {
    const { source, requests } = countingSource({
      user_ana: ana,
      user_ben: ben,
    });
    const profiles = withProfileCache(source, TTL_MS, now);

    await profiles.getProfiles(["user_ana"]);
    const result = await profiles.getProfiles(["user_ana", "user_ben"]);

    expect(result).toEqual(
      new Map([
        ["user_ana", ana],
        ["user_ben", ben],
      ]),
    );
    expect(requests).toEqual([["user_ana"], ["user_ben"]]);
  });

  it("remembers a user the source does not know, so it is not asked again", async () => {
    const { source, requests } = countingSource({});
    const profiles = withProfileCache(source, TTL_MS, now);

    await profiles.getProfiles(["user_gone"]);
    const result = await profiles.getProfiles(["user_gone"]);

    expect(result.size).toBe(0);
    expect(requests).toEqual([["user_gone"]]);
  });

  it("asks the source again once the TTL has passed", async () => {
    const { source, requests } = countingSource({ user_ana: ana });
    const profiles = withProfileCache(source, TTL_MS, now);

    await profiles.getProfiles(["user_ana"]);
    clock = TTL_MS;
    await profiles.getProfiles(["user_ana"]);

    expect(requests).toEqual([["user_ana"], ["user_ana"]]);
  });
});
