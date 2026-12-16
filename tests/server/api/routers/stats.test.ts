import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const cem = { name: "Cem Yılmaz", imageUrl: "https://img.clerk.com/cem" };
const timeZone = "Europe/London";

function nextMillisecond() {
  return new Promise((resolve) => setTimeout(resolve, 2));
}

describe("Leaderboard and Player stats", () => {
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
    asUser = "user_ana",
  ) {
    await nextMillisecond();
    return app.callerFor(asUser).game.record({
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

  it("ranks Players with at least one Game by wins, then by Win Rate", async () => {
    const sara = await guest("Sara");
    const deniz = await guest("Deniz");
    await guest("Zeynep");

    await play([anaId, cemId, sara.id], anaId);
    await play([anaId, cemId], cemId);
    await play([anaId, sara.id], anaId);
    await play([cemId, deniz.id], deniz.id);

    const { entries } = await app
      .callerFor("user_cem")
      .stats.leaderboard({ groupId });

    expect(
      entries.map(({ rank, player, wins, games, winRate }) => ({
        rank,
        name: player.name,
        wins,
        games,
        winRate,
      })),
    ).toEqual([
      { rank: 1, name: ana.name, wins: 2, games: 3, winRate: 2 / 3 },
      { rank: 2, name: "Deniz", wins: 1, games: 1, winRate: 1 },
      { rank: 3, name: cem.name, wins: 1, games: 3, winRate: 1 / 3 },
      { rank: 4, name: "Sara", wins: 0, games: 2, winRate: 0 },
    ]);
  });

  it("gives Players with the same wins and the same Win Rate a shared rank, A–Z, and skips the next rank", async () => {
    const burak = await guest("Burak");
    const mert = await guest("Mert");
    const selin = await guest("Selin");

    await play([anaId, cemId], anaId);
    await play([anaId, cemId], anaId);
    await play([mert.id, burak.id, selin.id], mert.id);
    await play([burak.id, mert.id, selin.id], burak.id);
    await play([mert.id, selin.id], selin.id);
    await play([burak.id, selin.id], selin.id);

    const { entries } = await app
      .callerFor("user_ana")
      .stats.leaderboard({ groupId });

    expect(entries.map(({ rank, player }) => [rank, player.name])).toEqual([
      [1, ana.name],
      [2, "Selin"],
      [3, "Burak"],
      [3, "Mert"],
      [5, cem.name],
    ]);
  });

  it("never counts Games from another Group", async () => {
    await play([anaId, cemId], anaId);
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
    await play([anaElsewhere, bob.id], bob.id, "2026-12-06", otherGroupId);

    const { entries } = await app
      .callerFor("user_ana")
      .stats.leaderboard({ groupId });
    const anaHere = await app
      .callerFor("user_ana")
      .stats.player({ groupId, playerId: anaId });

    expect(
      entries.map(({ player, wins, games }) => [player.name, wins, games]),
    ).toEqual([
      [ana.name, 1, 1],
      [cem.name, 0, 1],
    ]);
    expect(anaHere).toMatchObject({ wins: 1, games: 1, winRate: 1 });
    await expect(
      app.callerFor("user_ana").stats.player({ groupId, playerId: bob.id }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("keeps people outside the Group, and people not signed in, from reading its stats", async () => {
    await play([anaId, cemId], anaId);

    const outsider = app.callerFor("user_dan");
    const anonymous = app.anonymousCaller();
    for (const caller of [outsider, anonymous]) {
      const code = caller === outsider ? "NOT_FOUND" : "UNAUTHORIZED";
      await expect(caller.stats.leaderboard({ groupId })).rejects.toMatchObject(
        { code },
      );
      await expect(
        caller.stats.player({ groupId, playerId: anaId }),
      ).rejects.toMatchObject({ code });
    }
  });

  it("shows a Player's wins, Games and Win Rate, with their Victories newest first and who else played", async () => {
    const sara = await guest("Sara");
    const zeynep = await guest("Zeynep");

    const older = await play([anaId, sara.id], anaId, "2026-11-29");
    await play([anaId, cemId], cemId, "2026-12-06");
    const firstTonight = await play([sara.id, anaId], anaId, "2026-12-13");
    const lastTonight = await play(
      [cemId, anaId, sara.id],
      anaId,
      "2026-12-13",
    );

    const asCem = app.callerFor("user_cem");
    const anaStats = await asCem.stats.player({ groupId, playerId: anaId });
    const zeynepStats = await asCem.stats.player({
      groupId,
      playerId: zeynep.id,
    });

    expect(anaStats).toMatchObject({
      player: { id: anaId, name: ana.name, role: "owner" },
      wins: 3,
      games: 4,
      winRate: 3 / 4,
    });
    expect(
      anaStats.victories.map((game) => ({
        id: game.id,
        playedOn: game.playedOn,
        others: game.players
          .filter((player) => !player.isWinner)
          .map((player) => player.name),
      })),
    ).toEqual([
      {
        id: lastTonight.id,
        playedOn: "2026-12-13",
        others: [cem.name, "Sara"],
      },
      { id: firstTonight.id, playedOn: "2026-12-13", others: ["Sara"] },
      { id: older.id, playedOn: "2026-11-29", others: ["Sara"] },
    ]);
    expect(zeynepStats).toMatchObject({
      player: { name: "Zeynep", role: "guest" },
      wins: 0,
      games: 0,
      winRate: null,
      victories: [],
    });
  });

  it("compares Win Rates exactly, not as rounded percentages", async () => {
    const burak = await guest("Burak");
    const mert = await guest("Mert");

    await play([anaId, burak.id], burak.id);
    await play([anaId, mert.id], mert.id);
    for (let n = 0; n < 11; n++) await play([anaId, burak.id], anaId);
    for (let n = 0; n < 12; n++) await play([anaId, mert.id], anaId);

    const { entries } = await app
      .callerFor("user_ana")
      .stats.leaderboard({ groupId });

    expect(entries.map(({ rank, player }) => [rank, player.name])).toEqual([
      [1, ana.name],
      [2, "Burak"],
      [3, "Mert"],
    ]);
  });
});
