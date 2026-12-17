import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const cem = { name: "Cem Kaya", imageUrl: "https://img.clerk.com/cem" };
const dan = { name: "Dan Reyes", imageUrl: "https://img.clerk.com/dan" };
const timeZone = "Europe/London";

describe("The Public Stats Page", () => {
  let app: TestApp;
  let groupId: string;
  let anaId: string;
  let cemId: string;

  beforeAll(async () => {
    app = await createTestApp({ user_ana: ana, user_cem: cem, user_dan: dan });
  });

  beforeEach(async () => {
    await app.reset();
    groupId = (
      await app.callerFor("user_ana").group.create({ name: "Sunday Catan" })
    ).id;
    await app.addMember(groupId, { userId: "user_cem", role: "member" });
    const { players } = await app.callerFor("user_ana").group.get({ groupId });
    anaId = players.find((player) => player.name === ana.name)!.id;
    cemId = players.find((player) => player.name === cem.name)!.id;
  });

  async function play(lineUp: string[], winnerPlayerId: string) {
    await app.callerFor("user_ana").game.record({
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: lineUp.map((playerId) => ({ playerId, finalScore: null })),
      winnerPlayerId,
    });
  }

  async function publicSlug() {
    return (await app.callerFor("user_ana").group.publicLink({ groupId })).slug;
  }

  it("gives an Admin the Group's one link, which never changes", async () => {
    const first = await publicSlug();

    expect(first).toMatch(/^[A-Za-z0-9_-]{22,}$/);
    expect(await publicSlug()).toBe(first);
  });

  it("keeps the link from Members who aren't Admins", async () => {
    await expect(
      app.callerFor("user_cem").group.publicLink({ groupId }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("tells the Leaderboard tab whether the viewer can share it", async () => {
    const asAdmin = await app
      .callerFor("user_ana")
      .stats.leaderboard({ groupId });
    const asMember = await app
      .callerFor("user_cem")
      .stats.leaderboard({ groupId });

    expect(asAdmin.canShare).toBe(true);
    expect(asMember.canShare).toBe(false);
  });

  it("shows anyone with the link the Leaderboard, ranked as Members see it", async () => {
    const sara = await app
      .callerFor("user_ana")
      .player.createGuest({ groupId, name: "Sara" });
    await play([anaId, cemId, sara.id], cemId);
    await play([anaId, sara.id], sara.id);
    await play([anaId, cemId], cemId);
    const slug = await publicSlug();

    const membersView = await app
      .callerFor("user_cem")
      .stats.leaderboard({ groupId });
    for (const caller of [app.anonymousCaller(), app.callerFor("user_dan")]) {
      const view = await caller.stats.publicLeaderboard({ slug });

      expect(view).toEqual({
        state: "public",
        groupName: "Sunday Catan",
        games: 3,
        entries: membersView.entries.map(({ player, ...entry }) => ({
          ...entry,
          player: {
            id: player.id,
            name: player.name,
            imageUrl: player.imageUrl,
            role: player.role === "guest" ? "guest" : "member",
          },
        })),
      });
    }
  });

  it("shows no one's role in the Group", async () => {
    await play([anaId, cemId], anaId);
    const slug = await publicSlug();

    const view = await app.anonymousCaller().stats.publicLeaderboard({ slug });

    expect(
      view.state === "public" && view.entries.map(({ player }) => player.role),
    ).toEqual(["member", "member"]);
  });

  it("sends a Member to their own Group's Leaderboard", async () => {
    const slug = await publicSlug();

    expect(
      await app.callerFor("user_cem").stats.publicLeaderboard({ slug }),
    ).toEqual({ state: "member", groupId });
  });

  it("knows no Group by a made-up link", async () => {
    await expect(
      app
        .anonymousCaller()
        .stats.publicLeaderboard({ slug: "k3Xq9vB2mTzR7wLpAAAAAA" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
