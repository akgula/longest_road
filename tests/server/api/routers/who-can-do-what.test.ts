import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const dan = { name: "Dan Reyes", imageUrl: "https://img.clerk.com/dan" };
const timeZone = "Europe/London";

describe("Who can do what", () => {
  let app: TestApp;
  let groupId: string;
  let slug: string;
  let anaId: string;
  let saraId: string;
  let gameId: string;

  beforeAll(async () => {
    app = await createTestApp({ user_ana: ana, user_dan: dan });
  });

  beforeEach(async () => {
    await app.reset();
    const owner = app.callerFor("user_ana");
    groupId = (await owner.group.create({ name: "Sunday Catan" })).id;
    anaId = (await owner.group.get({ groupId })).players[0]!.id;
    saraId = (await owner.player.createGuest({ groupId, name: "Sara" })).id;
    gameId = (
      await owner.game.record({
        groupId,
        timeZone,
        playedOn: "2026-12-06",
        players: [
          { playerId: anaId, finalScore: 10 },
          { playerId: saraId, finalScore: 7 },
        ],
        winnerPlayerId: anaId,
      })
    ).id;
    slug = (await owner.group.publicLink({ groupId })).slug;
  });

  function privateReadsOf(caller: ReturnType<TestApp["callerFor"]>) {
    return [
      caller.group.get({ groupId }),
      caller.group.publicLink({ groupId }),
      caller.game.list({ groupId }),
      caller.game.get({ groupId, gameId }),
      caller.stats.leaderboard({ groupId }),
      caller.stats.player({ groupId, playerId: anaId }),
      caller.stats.headToHead({
        groupId,
        firstPlayerId: anaId,
        secondPlayerId: saraId,
      }),
    ];
  }

  it("shows someone not signed in only the Leaderboard", async () => {
    const anonymous = app.anonymousCaller();

    expect(await anonymous.stats.publicLeaderboard({ slug })).toMatchObject({
      state: "public",
      groupName: "Sunday Catan",
      games: 1,
      entries: [
        { rank: 1, player: { name: ana.name }, wins: 1, games: 1 },
        { rank: 2, player: { name: "Sara" }, wins: 0, games: 1 },
      ],
    });
    for (const read of privateReadsOf(anonymous)) {
      await expect(read).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
  });

  it("lets a signed-in non-member see the Public Stats Page but never read the private Group", async () => {
    const outsider = app.callerFor("user_dan");

    expect(await outsider.stats.publicLeaderboard({ slug })).toMatchObject({
      state: "public",
      groupName: "Sunday Catan",
    });
    for (const read of privateReadsOf(outsider)) {
      await expect(read).rejects.toMatchObject({ code: "NOT_FOUND" });
    }
  });
});
