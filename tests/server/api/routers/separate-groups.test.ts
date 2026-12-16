import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const ben = { name: "Ben Okafor", imageUrl: "https://img.clerk.com/ben" };
const cem = { name: "Cem Kaya", imageUrl: "https://img.clerk.com/cem" };
const timeZone = "Europe/London";

describe("Separate Groups", () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await createTestApp({ user_ana: ana, user_ben: ben, user_cem: cem });
  });

  beforeEach(async () => {
    await app.reset();
  });

  async function groupWithGuestCem(ownerUserId: string, name: string) {
    const owner = app.callerFor(ownerUserId);
    const groupId = (await owner.group.create({ name })).id;
    const ownerPlayerId = (await owner.group.get({ groupId })).players[0]!.id;
    const guest = await owner.player.createGuest({ groupId, name: "Cem" });
    const { token } = await owner.invite.linkFor({
      groupId,
      playerId: guest.id,
    });
    return { groupId, ownerPlayerId, guestId: guest.id, token };
  }

  async function play(
    ownerUserId: string,
    groupId: string,
    lineUp: string[],
    winnerPlayerId: string,
  ) {
    await app.callerFor(ownerUserId).game.record({
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: lineUp.map((playerId) => ({ playerId, finalScore: null })),
      winnerPlayerId,
    });
  }

  it("lets one person claim Guests in two Groups and keeps each Group's stats apart under one Profile", async () => {
    const weekdays = await groupWithGuestCem("user_ana", "Weekday Catan");
    const sundays = await groupWithGuestCem("user_ben", "Sunday Catan");
    const weekdayLineUp = [weekdays.ownerPlayerId, weekdays.guestId];
    await play("user_ana", weekdays.groupId, weekdayLineUp, weekdays.guestId);
    await play("user_ana", weekdays.groupId, weekdayLineUp, weekdays.guestId);
    const sundayLineUp = [sundays.ownerPlayerId, sundays.guestId];
    await play(
      "user_ben",
      sundays.groupId,
      sundayLineUp,
      sundays.ownerPlayerId,
    );

    const cemCaller = app.callerFor("user_cem");
    await cemCaller.invite.accept({ token: weekdays.token });
    await cemCaller.invite.accept({ token: sundays.token });

    const weekdayCem = await cemCaller.stats.player({
      groupId: weekdays.groupId,
      playerId: weekdays.guestId,
    });
    const sundayCem = await cemCaller.stats.player({
      groupId: sundays.groupId,
      playerId: sundays.guestId,
    });
    expect(weekdayCem).toMatchObject({ wins: 2, games: 2 });
    expect(sundayCem).toMatchObject({ wins: 0, games: 1 });
    for (const summary of [weekdayCem, sundayCem]) {
      expect(summary.player).toMatchObject({
        name: "Cem Kaya",
        imageUrl: cem.imageUrl,
        role: "member",
      });
    }
    expect(
      (await cemCaller.group.listMine()).map((group) => group.name),
    ).toEqual(expect.arrayContaining(["Weekday Catan", "Sunday Catan"]));
  });

  it("lands a newcomer on the Group they just joined", async () => {
    const weekdays = await groupWithGuestCem("user_ana", "Weekday Catan");

    await app.callerFor("user_cem").invite.accept({ token: weekdays.token });

    expect(await app.callerFor("user_cem").group.land()).toEqual({
      groupId: weekdays.groupId,
    });
  });
});
