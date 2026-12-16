import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

describe("Adding Guests to a Group", () => {
  let app: TestApp;
  let groupId: string;

  beforeAll(async () => {
    app = await createTestApp({
      user_ana: { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" },
      user_ben: {
        name: "Zehra Okafor",
        imageUrl: "https://img.clerk.com/zehra",
      },
      user_cem: { name: "Cem Yılmaz", imageUrl: "https://img.clerk.com/cem" },
    });
  });

  beforeEach(async () => {
    await app.reset();
    const created = await app
      .callerFor("user_ana")
      .group.create({ name: "Catan Sundays" });
    groupId = created.id;
    await app.addMember(groupId, { userId: "user_ben", role: "admin" });
    await app.addMember(groupId, { userId: "user_cem", role: "member" });
  });

  async function playerNamesSeenBy(userId: string) {
    const group = await app.callerFor(userId).group.get({ groupId });
    return group.players
      .filter((player) => player.role === "guest")
      .map((player) => player.name)
      .sort();
  }

  it("lets the Owner and other Admins add a Guest by name, who then shows among the Group's Players", async () => {
    await app
      .callerFor("user_ana")
      .player.createGuest({ groupId, name: "Sara" });
    await app
      .callerFor("user_ben")
      .player.createGuest({ groupId, name: "  Deniz  " });

    expect(await playerNamesSeenBy("user_cem")).toEqual(["Deniz", "Sara"]);
  });

  it("keeps Members who aren't Admins, and people outside the Group, from adding Guests", async () => {
    await expect(
      app.callerFor("user_cem").player.createGuest({ groupId, name: "Sara" }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      app.callerFor("user_dan").player.createGuest({ groupId, name: "Sara" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(
      app.anonymousCaller().player.createGuest({ groupId, name: "Sara" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    expect(await playerNamesSeenBy("user_ana")).toEqual([]);
  });

  it("tells Admins, and only Admins, that they may add Guests", async () => {
    const canAddGuests = async (userId: string) =>
      (await app.callerFor(userId).group.get({ groupId })).canAddGuests;

    expect(await canAddGuests("user_ana")).toBe(true);
    expect(await canAddGuests("user_ben")).toBe(true);
    expect(await canAddGuests("user_cem")).toBe(false);
  });

  it("lists Members first and then Guests, each in name order", async () => {
    for (const name of ["Zeynep", "Deniz"]) {
      await app.callerFor("user_ana").player.createGuest({ groupId, name });
    }

    const { players } = await app.callerFor("user_cem").group.get({ groupId });

    expect(players.map((player) => player.name)).toEqual([
      "Ana Santos",
      "Cem Yılmaz",
      "Zehra Okafor",
      "Deniz",
      "Zeynep",
    ]);
  });
});
