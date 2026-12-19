import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const cem = { name: "Cem Yılmaz", imageUrl: "https://img.clerk.com/cem" };
const timeZone = "Europe/London";

describe("Head-to-Head", () => {
  let app: TestApp;
  let groupId: string;
  let anaId: string;
  let cemId: string;

  beforeAll(async () => {
    app = await createTestApp({ user_ana: ana, user_cem: cem });
  });

  beforeEach(async () => {
    await app.reset();
    groupId = (
      await app.callerFor("user_ana").group.create({ name: "Catan Sundays" })
    ).id;
    await app.addMember(groupId, { userId: "user_cem", role: "member" });
    const { players } = await app.callerFor("user_ana").group.get({ groupId });
    anaId = players.find((player) => player.name === ana.name)!.id;
    cemId = players.find((player) => player.name === cem.name)!.id;
  });

  async function play(
    lineUp: string[],
    winnerPlayerId: string,
    playedOn = "2026-12-06",
    inGroup = groupId,
  ) {
    return app.callerFor("user_ana").game.record({
      groupId: inGroup,
      timeZone,
      playedOn,
      players: lineUp.map((playerId) => ({ playerId, finalScore: null })),
      winnerPlayerId,
    });
  }

  function guest(name: string) {
    return app.callerFor("user_ana").player.createGuest({ groupId, name });
  }

  it("counts only Shared Games: a win for the first Player, a loss when the second won, and a draw when neither did", async () => {
    const sara = await guest("Sara");

    await play([anaId, cemId], anaId);
    await play([anaId, cemId, sara.id], anaId);
    await play([cemId, anaId], cemId);
    await play([anaId, cemId, sara.id], sara.id);
    await play([anaId, sara.id], anaId);
    await play([cemId, sara.id], cemId);

    const record = await app.callerFor("user_cem").stats.headToHead({
      groupId,
      firstPlayerId: anaId,
      secondPlayerId: cemId,
    });

    expect(record).toMatchObject({ wins: 2, losses: 1, draws: 1 });
  });

  it("lists the Shared Games newest first, with their Players and Winner", async () => {
    const sara = await guest("Sara");

    const older = await play([anaId, cemId], cemId, "2026-11-29");
    await play([anaId, sara.id], anaId, "2026-12-06");
    const first = await play([anaId, cemId, sara.id], sara.id, "2026-12-06");
    const second = await play([cemId, anaId], anaId, "2026-12-06");

    const { sharedGames } = await app.callerFor("user_ana").stats.headToHead({
      groupId,
      firstPlayerId: cemId,
      secondPlayerId: anaId,
    });

    expect(
      sharedGames.map((game) => ({
        id: game.id,
        playedOn: game.playedOn,
        winner: game.players.find((player) => player.isWinner)?.name,
        players: game.players.length,
      })),
    ).toEqual([
      { id: second.id, playedOn: "2026-12-06", winner: ana.name, players: 2 },
      { id: first.id, playedOn: "2026-12-06", winner: "Sara", players: 3 },
      { id: older.id, playedOn: "2026-11-29", winner: cem.name, players: 2 },
    ]);
  });

  it("numbers each Shared Game among all the Group's Games and tells its story", async () => {
    const sara = await guest("Sara");
    await play([anaId, cemId], anaId, "2026-12-01");
    await play([anaId, sara.id], anaId, "2026-12-03");
    await play([anaId, cemId], anaId, "2026-12-06");

    const { sharedGames } = await app.callerFor("user_cem").stats.headToHead({
      groupId,
      firstPlayerId: anaId,
      secondPlayerId: cemId,
    });

    expect(
      sharedGames.map((game) => ({
        number: game.number,
        storylines: game.storylines.map((storyline) => storyline.text),
      })),
    ).toEqual([
      { number: 3, storylines: ["3rd win in a row"] },
      { number: 1, storylines: ["First win!"] },
    ]);
  });

  it("is an empty record for two Players with no Shared Games", async () => {
    const sara = await guest("Sara");
    await play([anaId, cemId], anaId);

    const record = await app.callerFor("user_ana").stats.headToHead({
      groupId,
      firstPlayerId: sara.id,
      secondPlayerId: cemId,
    });

    expect(record).toEqual({ wins: 0, losses: 0, draws: 0, sharedGames: [] });
  });

  it("reflects a new Game straight away", async () => {
    const pair = { groupId, firstPlayerId: anaId, secondPlayerId: cemId };
    await play([anaId, cemId], anaId);
    expect(
      await app.callerFor("user_ana").stats.headToHead(pair),
    ).toMatchObject({ wins: 1, losses: 0, draws: 0 });

    await play([anaId, cemId], cemId);

    expect(
      await app.callerFor("user_ana").stats.headToHead(pair),
    ).toMatchObject({ wins: 1, losses: 1, draws: 0 });
  });

  it("refuses a Player who isn't in the Group, and a Player against themselves", async () => {
    const otherGroupId = (
      await app.callerFor("user_ana").group.create({ name: "Work Catan" })
    ).id;
    const { players: otherPlayers } = await app
      .callerFor("user_ana")
      .group.get({ groupId: otherGroupId });
    const anaElsewhere = otherPlayers[0]!.id;
    const bob = await app
      .callerFor("user_ana")
      .player.createGuest({ groupId: otherGroupId, name: "Bob" });
    await play([anaElsewhere, bob.id], bob.id, "2026-12-06", otherGroupId);

    const asAna = app.callerFor("user_ana");
    await expect(
      asAna.stats.headToHead({
        groupId,
        firstPlayerId: anaId,
        secondPlayerId: bob.id,
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(
      asAna.stats.headToHead({
        groupId,
        firstPlayerId: anaId,
        secondPlayerId: anaId,
      }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("tells the viewer which Player they are, to start from them", async () => {
    const asCem = app.callerFor("user_cem");

    expect(await asCem.group.get({ groupId })).toMatchObject({
      viewerPlayerId: cemId,
    });
    expect(
      await asCem.stats.player({ groupId, playerId: anaId }),
    ).toMatchObject({ player: { id: anaId }, viewerPlayerId: cemId });
  });

  it("keeps people outside the Group, and people not signed in, from viewing it", async () => {
    await play([anaId, cemId], anaId);
    const pair = { groupId, firstPlayerId: anaId, secondPlayerId: cemId };

    await expect(
      app.callerFor("user_dan").stats.headToHead(pair),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(
      app.anonymousCaller().stats.headToHead(pair),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
