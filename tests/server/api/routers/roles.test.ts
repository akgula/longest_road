import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

describe("Roles", () => {
  let app: TestApp;
  let groupId: string;

  beforeAll(async () => {
    app = await createTestApp({
      user_ana: { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" },
      user_ben: { name: "Ben Okafor", imageUrl: "https://img.clerk.com/ben" },
      user_cem: { name: "Cem Yılmaz", imageUrl: "https://img.clerk.com/cem" },
    });
  });

  beforeEach(async () => {
    await app.reset();
    groupId = (
      await app.callerFor("user_ana").group.create({ name: "Catan Sundays" })
    ).id;
    await app.addMember(groupId, { userId: "user_ben", role: "admin" });
    await app.addMember(groupId, { userId: "user_cem", role: "member" });
  });

  async function playerIdOf(name: string) {
    const { players } = await app.callerFor("user_ana").group.get({ groupId });
    const player = players.find((candidate) => candidate.name === name);
    if (!player) throw new Error(`No Player named ${name}`);
    return player.id;
  }

  async function rolesSeenBy(userId: string) {
    const { players } = await app.callerFor(userId).group.get({ groupId });
    return Object.fromEntries(
      players.map((player) => [player.name, player.role]),
    );
  }

  it("lets the Owner make a Member an Admin, who can then add Guests at once", async () => {
    await app.callerFor("user_ana").player.changeRole({
      groupId,
      playerId: await playerIdOf("Cem Yılmaz"),
      role: "admin",
    });

    expect(await rolesSeenBy("user_ben")).toMatchObject({
      "Ana Santos": "owner",
      "Ben Okafor": "admin",
      "Cem Yılmaz": "admin",
    });
    await expect(
      app.callerFor("user_cem").player.createGuest({ groupId, name: "Sara" }),
    ).resolves.toMatchObject({ name: "Sara" });
  });

  it("lets the Owner remove an Admin, who then can't do Admin things", async () => {
    await app.callerFor("user_ana").player.changeRole({
      groupId,
      playerId: await playerIdOf("Ben Okafor"),
      role: "member",
    });

    expect(await rolesSeenBy("user_cem")).toMatchObject({
      "Ben Okafor": "member",
    });
    await expect(
      app.callerFor("user_ben").player.createGuest({ groupId, name: "Sara" }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("tells the Player page who may change this Player's role", async () => {
    const cemId = await playerIdOf("Cem Yılmaz");
    const anaId = await playerIdOf("Ana Santos");
    const saraId = (
      await app
        .callerFor("user_ana")
        .player.createGuest({ groupId, name: "Sara" })
    ).id;
    const canChangeRole = async (userId: string, playerId: string) =>
      (await app.callerFor(userId).stats.player({ groupId, playerId }))
        .canChangeRole;

    expect(await canChangeRole("user_ana", cemId)).toBe(true);
    expect(
      await canChangeRole("user_ana", await playerIdOf("Ben Okafor")),
    ).toBe(true);
    expect(await canChangeRole("user_ana", anaId)).toBe(false);
    expect(await canChangeRole("user_ana", saraId)).toBe(false);
    expect(await canChangeRole("user_ben", cemId)).toBe(false);
    expect(await canChangeRole("user_cem", cemId)).toBe(false);
  });

  it("never gives a Guest a role", async () => {
    const saraId = (
      await app
        .callerFor("user_ana")
        .player.createGuest({ groupId, name: "Sara" })
    ).id;

    await expect(
      app
        .callerFor("user_ana")
        .player.changeRole({ groupId, playerId: saraId, role: "admin" }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(await rolesSeenBy("user_ana")).toMatchObject({ Sara: "guest" });
  });

  it("refuses a Player from another Group", async () => {
    const otherGroupId = (
      await app.callerFor("user_ben").group.create({ name: "Elsewhere" })
    ).id;
    const { players } = await app
      .callerFor("user_ben")
      .group.get({ groupId: otherGroupId });

    await expect(
      app.callerFor("user_ana").player.changeRole({
        groupId,
        playerId: players[0]!.id,
        role: "member",
      }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(
      (await app.callerFor("user_ben").group.get({ groupId: otherGroupId }))
        .isOwner,
    ).toBe(true);
  });
});
