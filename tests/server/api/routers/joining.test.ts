import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const cem = { name: "Cem Kaya", imageUrl: "https://img.clerk.com/cem" };
const deniz = { name: "Deniz Arslan", imageUrl: "https://img.clerk.com/deniz" };
const timeZone = "Europe/London";

describe("Joining", () => {
  let app: TestApp;
  let groupId: string;
  let anaId: string;
  let guestCemId: string;

  beforeAll(async () => {
    app = await createTestApp({
      user_ana: ana,
      user_cem: cem,
      user_deniz: deniz,
    });
  });

  beforeEach(async () => {
    await app.reset();
    groupId = (
      await app.callerFor("user_ana").group.create({ name: "Sunday Catan" })
    ).id;
    const { players } = await app.callerFor("user_ana").group.get({ groupId });
    anaId = players[0]!.id;
    guestCemId = (
      await app
        .callerFor("user_ana")
        .player.createGuest({ groupId, name: "Cem" })
    ).id;
    await play([anaId, guestCemId], guestCemId, "2026-11-29");
    await play([anaId, guestCemId], anaId, "2026-12-06");
  });

  async function play(
    lineUp: string[],
    winnerPlayerId: string,
    playedOn: string,
  ) {
    await app.callerFor("user_ana").game.record({
      groupId,
      timeZone,
      playedOn,
      players: lineUp.map((playerId) => ({ playerId, finalScore: null })),
      winnerPlayerId,
    });
  }

  async function inviteCem() {
    const { token } = await app
      .callerFor("user_ana")
      .invite.linkFor({ groupId, playerId: guestCemId });
    return token;
  }

  it("lets a new person accept an Admin's Invite and keep the Guest's Games under their Profile", async () => {
    const token = await inviteCem();

    const joined = await app.callerFor("user_cem").invite.accept({ token });

    expect(joined).toEqual({
      state: "joined",
      groupId,
      groupName: "Sunday Catan",
      guestName: "Cem",
      games: 2,
    });
    const summary = await app
      .callerFor("user_cem")
      .stats.player({ groupId, playerId: guestCemId });
    expect(summary.player).toMatchObject({
      name: "Cem Kaya",
      imageUrl: cem.imageUrl,
      role: "member",
    });
    expect(summary).toMatchObject({ wins: 1, games: 2 });
    expect(summary.viewerPlayerId).toBe(guestCemId);
  });

  it("refuses an Invite that has already been used, naming the Group to ask", async () => {
    const token = await inviteCem();
    await app.callerFor("user_cem").invite.accept({ token });

    expect(await app.callerFor("user_deniz").invite.accept({ token })).toEqual({
      state: "invalid",
      groupName: "Sunday Catan",
    });
    expect(
      await app.callerFor("user_deniz").group.listMine(),
    ).not.toContainEqual(expect.objectContaining({ id: groupId }));
  });

  it("treats accepting your own used Invite again as joined, without claiming twice", async () => {
    const token = await inviteCem();
    await app.callerFor("user_cem").invite.accept({ token });

    expect(await app.callerFor("user_cem").invite.accept({ token })).toEqual({
      state: "joined",
      groupId,
      groupName: "Sunday Catan",
      guestName: "Cem",
      games: 2,
    });
  });

  it("refuses an unknown token without naming a Group", async () => {
    expect(
      await app.callerFor("user_cem").invite.accept({ token: "made-up" }),
    ).toEqual({ state: "invalid", groupName: null });
  });

  it("refuses a Member of the Group an Invite for another Guest there, and leaves that Guest unclaimed", async () => {
    await app.callerFor("user_cem").invite.accept({ token: await inviteCem() });
    const guestDeniz = await app
      .callerFor("user_ana")
      .player.createGuest({ groupId, name: "Deniz" });
    const { token } = await app
      .callerFor("user_ana")
      .invite.linkFor({ groupId, playerId: guestDeniz.id });

    expect(await app.callerFor("user_cem").invite.accept({ token })).toEqual({
      state: "alreadyMember",
      groupId,
      groupName: "Sunday Catan",
      guestName: "Deniz",
      memberName: "Cem Kaya",
    });
    expect(
      await app.callerFor("user_deniz").invite.accept({ token }),
    ).toMatchObject({ state: "joined", guestName: "Deniz" });
  });

  it("lets only Admins create an Invite, and only for a Guest", async () => {
    await app.addMember(groupId, { userId: "user_deniz", role: "member" });

    await expect(
      app
        .callerFor("user_deniz")
        .invite.linkFor({ groupId, playerId: guestCemId }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      app.anonymousCaller().invite.linkFor({ groupId, playerId: guestCemId }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(
      app.callerFor("user_ana").invite.linkFor({ groupId, playerId: anaId }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("keeps one live link per Guest until a new one replaces it", async () => {
    const first = await inviteCem();
    expect(await inviteCem()).toBe(first);

    const { token: renewed } = await app
      .callerFor("user_ana")
      .invite.renew({ groupId, playerId: guestCemId });

    expect(renewed).not.toBe(first);
    expect(await inviteCem()).toBe(renewed);
    expect(
      await app.callerFor("user_cem").invite.accept({ token: first }),
    ).toEqual({ state: "invalid", groupName: "Sunday Catan" });
    expect(
      await app.callerFor("user_cem").invite.accept({ token: renewed }),
    ).toMatchObject({ state: "joined" });
  });

  it("refuses a link left live for a Guest someone has since claimed, and keeps the Claim", async () => {
    await app.callerFor("user_cem").invite.accept({ token: await inviteCem() });
    await app.addLiveInvite({
      token: "made-while-claiming",
      groupId,
      playerId: guestCemId,
      createdByUserId: "user_ana",
    });

    const deniz = app.callerFor("user_deniz");
    const stale = { token: "made-while-claiming" };
    const invalid = { state: "invalid", groupName: "Sunday Catan" };
    expect(await deniz.invite.lookup(stale)).toEqual(invalid);
    expect(await deniz.invite.accept(stale)).toEqual(invalid);
    const { players } = await app.callerFor("user_cem").group.get({ groupId });
    expect(players).toContainEqual(
      expect.objectContaining({ id: guestCemId, name: "Cem Kaya" }),
    );
  });

  it("can't make a link for a Guest who has been claimed", async () => {
    await app.callerFor("user_cem").invite.accept({ token: await inviteCem() });

    await expect(inviteCem()).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("shows anyone what an Invite is for, without the Group's other Players", async () => {
    const token = await inviteCem();

    expect(await app.anonymousCaller().invite.lookup({ token })).toEqual({
      state: "open",
      groupName: "Sunday Catan",
      invitedBy: "Ana",
      guest: { id: guestCemId, name: "Cem", imageUrl: null, role: "guest" },
      wins: 1,
      games: 2,
      viewerName: null,
    });
    expect(
      await app.callerFor("user_cem").invite.lookup({ token }),
    ).toMatchObject({ state: "open", viewerName: "Cem Kaya" });
  });

  it("tells whoever opens an Invite whether it still works for them", async () => {
    const token = await inviteCem();
    await app.callerFor("user_cem").invite.accept({ token });
    const guestDeniz = await app
      .callerFor("user_ana")
      .player.createGuest({ groupId, name: "Deniz" });
    const { token: forDeniz } = await app
      .callerFor("user_ana")
      .invite.linkFor({ groupId, playerId: guestDeniz.id });

    expect(await app.anonymousCaller().invite.lookup({ token })).toEqual({
      state: "invalid",
      groupName: "Sunday Catan",
    });
    expect(
      await app.callerFor("user_cem").invite.lookup({ token }),
    ).toMatchObject({ state: "joined", groupId });
    expect(
      await app.callerFor("user_cem").invite.lookup({ token: forDeniz }),
    ).toMatchObject({ state: "alreadyMember", guestName: "Deniz" });
    expect(
      await app.anonymousCaller().invite.lookup({ token: "made-up" }),
    ).toEqual({ state: "invalid", groupName: null });
  });

  it("offers the Invite on a Guest's Player page to Admins only", async () => {
    await app.addMember(groupId, { userId: "user_deniz", role: "member" });
    const canInvite = async (userId: string, playerId: string) =>
      (await app.callerFor(userId).stats.player({ groupId, playerId }))
        .canInvite;

    expect(await canInvite("user_ana", guestCemId)).toBe(true);
    expect(await canInvite("user_ana", anaId)).toBe(false);
    expect(await canInvite("user_deniz", guestCemId)).toBe(false);
  });

  it("gives the Admin what to say when sharing the link", async () => {
    expect(
      await app
        .callerFor("user_ana")
        .invite.linkFor({ groupId, playerId: guestCemId }),
    ).toMatchObject({ groupName: "Sunday Catan", invitedBy: "Ana" });
    expect(
      await app
        .callerFor("user_ana")
        .invite.renew({ groupId, playerId: guestCemId }),
    ).toMatchObject({ groupName: "Sunday Catan", invitedBy: "Ana" });
  });
});
