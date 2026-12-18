import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { MAX_FINAL_SCORE, MAX_PLAYERS, MIN_PLAYERS } from "~/lib/game-rules";
import { todayIn } from "~/lib/played-on";
import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const ben = { name: "Ben Okafor", imageUrl: "https://img.clerk.com/ben" };
const cem = { name: "Cem Yılmaz", imageUrl: "https://img.clerk.com/cem" };
const timeZone = "Europe/London";

describe("A Sunday season of Games", () => {
  let app: TestApp;
  let groupId: string;
  let anaId: string;
  let cemId: string;

  beforeAll(async () => {
    app = await createTestApp({ user_ana: ana, user_ben: ben, user_cem: cem });
  });

  beforeEach(async () => {
    await app.reset();
    const created = await app
      .callerFor("user_ana")
      .group.create({ name: "Catan Sundays" });
    groupId = created.id;
    await app.addMember(groupId, { userId: "user_cem", role: "member" });

    const { players } = await app.callerFor("user_ana").group.get({ groupId });
    anaId = players.find((player) => player.name === ana.name)!.id;
    cemId = players.find((player) => player.name === cem.name)!.id;
  });

  it("lets Admins add the regulars as Guests, any Member record the Games, and everyone read them back newest first", async () => {
    const asAna = app.callerFor("user_ana");
    const asCem = app.callerFor("user_cem");
    const sara = await asAna.player.createGuest({ groupId, name: "Sara" });
    const deniz = await asAna.player.createGuest({ groupId, name: "Deniz" });

    const lastSunday = await asCem.game.record({
      groupId,
      timeZone,
      playedOn: "2026-11-29",
      players: [
        { playerId: anaId, finalScore: 7 },
        { playerId: sara.id, finalScore: 10 },
        { playerId: cemId, finalScore: 8 },
      ],
      winnerPlayerId: sara.id,
    });
    const firstTonight = await asAna.game.record({
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: [
        { playerId: deniz.id, finalScore: null },
        { playerId: anaId, finalScore: null },
      ],
      winnerPlayerId: anaId,
    });
    const rematch = await asCem.game.record({
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: [
        { playerId: anaId, finalScore: 6 },
        { playerId: cemId, finalScore: 10 },
        { playerId: deniz.id, finalScore: null },
        { playerId: sara.id, finalScore: 9 },
      ],
      winnerPlayerId: cemId,
    });

    const history = await asCem.game.list({ groupId });

    expect(history).toEqual([
      {
        id: rematch.id,
        playedOn: "2026-12-06",
        number: 3,
        storylines: [
          { kind: "first-win", text: "First win!" },
          { kind: "close-game", text: "Won by 1 point" },
        ],
        players: [
          {
            id: cemId,
            name: cem.name,
            imageUrl: cem.imageUrl,
            role: "member",
            finalScore: 10,
            isWinner: true,
          },
          {
            id: sara.id,
            name: "Sara",
            imageUrl: null,
            role: "guest",
            finalScore: 9,
            isWinner: false,
          },
          {
            id: anaId,
            name: ana.name,
            imageUrl: ana.imageUrl,
            role: "owner",
            finalScore: 6,
            isWinner: false,
          },
          {
            id: deniz.id,
            name: "Deniz",
            imageUrl: null,
            role: "guest",
            finalScore: null,
            isWinner: false,
          },
        ],
      },
      {
        id: firstTonight.id,
        playedOn: "2026-12-06",
        number: 2,
        storylines: [
          { kind: "first-win", text: "First win!" },
          { kind: "debut", text: "Deniz's first game" },
        ],
        players: [
          expect.objectContaining({
            id: anaId,
            isWinner: true,
            finalScore: null,
          }),
          expect.objectContaining({
            id: deniz.id,
            isWinner: false,
            finalScore: null,
          }),
        ],
      },
      {
        id: lastSunday.id,
        playedOn: "2026-11-29",
        number: 1,
        storylines: [{ kind: "first-win", text: "First win!" }],
        players: [
          expect.objectContaining({
            id: sara.id,
            isWinner: true,
            finalScore: 10,
          }),
          expect.objectContaining({
            id: cemId,
            isWinner: false,
            finalScore: 8,
          }),
          expect.objectContaining({
            id: anaId,
            isWinner: false,
            finalScore: 7,
          }),
        ],
      },
    ]);

    const { entries } = await asCem.stats.leaderboard({ groupId });

    expect(
      entries.map(({ rank, player, wins, games, winRate }) => ({
        rank,
        id: player.id,
        wins,
        games,
        winRate,
      })),
    ).toEqual([
      { rank: 1, id: cemId, wins: 1, games: 2, winRate: 0.5 },
      { rank: 2, id: sara.id, wins: 1, games: 2, winRate: 0.5 },
      { rank: 3, id: anaId, wins: 1, games: 3, winRate: 1 / 3 },
      { rank: 4, id: deniz.id, wins: 0, games: 2, winRate: 0 },
    ]);
  });

  it("settles the rivalry between two regulars over a season, chess-style", async () => {
    const asAna = app.callerFor("user_ana");
    const asCem = app.callerFor("user_cem");
    const sara = await asAna.player.createGuest({ groupId, name: "Sara" });
    const deniz = await asAna.player.createGuest({ groupId, name: "Deniz" });
    const season = [
      { playedOn: "2026-09-06", lineUp: [anaId, cemId], winner: anaId },
      {
        playedOn: "2026-09-13",
        lineUp: [anaId, cemId, sara.id],
        winner: sara.id,
      },
      {
        playedOn: "2026-09-20",
        lineUp: [anaId, cemId, deniz.id],
        winner: cemId,
      },
      { playedOn: "2026-09-27", lineUp: [anaId, sara.id], winner: anaId },
      {
        playedOn: "2026-10-04",
        lineUp: [cemId, anaId, sara.id, deniz.id],
        winner: deniz.id,
      },
      {
        playedOn: "2026-10-11",
        lineUp: [anaId, cemId, sara.id],
        winner: anaId,
      },
      { playedOn: "2026-10-18", lineUp: [anaId, cemId], winner: cemId },
      { playedOn: "2026-10-25", lineUp: [cemId, deniz.id], winner: cemId },
      {
        playedOn: "2026-11-01",
        lineUp: [anaId, cemId, deniz.id],
        winner: deniz.id,
      },
      {
        playedOn: "2026-11-08",
        lineUp: [anaId, cemId, sara.id],
        winner: sara.id,
      },
      {
        playedOn: "2026-11-15",
        lineUp: [anaId, cemId, sara.id, deniz.id],
        winner: anaId,
      },
      {
        playedOn: "2026-11-29",
        lineUp: [anaId, cemId, deniz.id],
        winner: deniz.id,
      },
    ];
    for (const [n, game] of season.entries()) {
      await (n % 2 === 0 ? asAna : asCem).game.record({
        groupId,
        timeZone,
        playedOn: game.playedOn,
        players: game.lineUp.map((playerId) => ({
          playerId,
          finalScore: null,
        })),
        winnerPlayerId: game.winner,
      });
    }

    const anaVsCem = await asCem.stats.headToHead({
      groupId,
      firstPlayerId: anaId,
      secondPlayerId: cemId,
    });
    const cemVsAna = await asAna.stats.headToHead({
      groupId,
      firstPlayerId: cemId,
      secondPlayerId: anaId,
    });

    expect(anaVsCem).toMatchObject({ wins: 3, losses: 2, draws: 5 });
    expect(anaVsCem.sharedGames).toHaveLength(10);
    expect(cemVsAna).toMatchObject({ wins: 2, losses: 3, draws: 5 });
  });

  it("lets an Admin correct a mistaken Game and remove one that never happened, and every stat follows straight away", async () => {
    const asAna = app.callerFor("user_ana");
    const asCem = app.callerFor("user_cem");
    const sara = await asAna.player.createGuest({ groupId, name: "Sara" });

    const settled = await asCem.game.record({
      groupId,
      timeZone,
      playedOn: "2026-11-29",
      players: [
        { playerId: anaId, finalScore: 10 },
        { playerId: cemId, finalScore: 7 },
      ],
      winnerPlayerId: anaId,
    });
    const misrecorded = await asCem.game.record({
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: [
        { playerId: anaId, finalScore: null },
        { playerId: cemId, finalScore: null },
      ],
      winnerPlayerId: cemId,
    });
    const doubleEntry = await asCem.game.record({
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: [
        { playerId: anaId, finalScore: null },
        { playerId: cemId, finalScore: null },
      ],
      winnerPlayerId: cemId,
    });

    const standings = async () =>
      (await asCem.stats.leaderboard({ groupId })).entries.map(
        ({ player, wins, games, winRate }) => ({
          id: player.id,
          wins,
          games,
          winRate,
        }),
      );
    const rivalry = async () => {
      const { wins, losses, draws } = await asCem.stats.headToHead({
        groupId,
        firstPlayerId: anaId,
        secondPlayerId: cemId,
      });
      return { wins, losses, draws };
    };

    expect(await standings()).toEqual([
      { id: cemId, wins: 2, games: 3, winRate: 2 / 3 },
      { id: anaId, wins: 1, games: 3, winRate: 1 / 3 },
    ]);
    expect(await rivalry()).toEqual({ wins: 1, losses: 2, draws: 0 });

    await asAna.game.update({
      groupId,
      gameId: misrecorded.id,
      timeZone,
      playedOn: "2026-12-06",
      players: [
        { playerId: anaId, finalScore: 8 },
        { playerId: cemId, finalScore: 6 },
        { playerId: sara.id, finalScore: 10 },
      ],
      winnerPlayerId: sara.id,
    });
    await asAna.game.delete({ groupId, gameId: doubleEntry.id });

    expect(await standings()).toEqual([
      { id: sara.id, wins: 1, games: 1, winRate: 1 },
      { id: anaId, wins: 1, games: 2, winRate: 0.5 },
      { id: cemId, wins: 0, games: 2, winRate: 0 },
    ]);
    expect(await rivalry()).toEqual({ wins: 1, losses: 0, draws: 1 });
    expect(
      (await asCem.game.list({ groupId })).map((game) => ({
        id: game.id,
        winner: game.players.find((player) => player.isWinner)?.id,
      })),
    ).toEqual([
      { id: misrecorded.id, winner: sara.id },
      { id: settled.id, winner: anaId },
    ]);
    expect(
      (await asCem.stats.player({ groupId, playerId: cemId })).victories,
    ).toEqual([]);
  });

  it("rejects Games that can't have happened, and records none of them", async () => {
    const asAna = app.callerFor("user_ana");
    const guests = await Promise.all(
      Array.from({ length: MAX_PLAYERS }, (_, n) =>
        asAna.player.createGuest({ groupId, name: `Guest ${n + 1}` }),
      ),
    );
    const otherGroup = await app
      .callerFor("user_ben")
      .group.create({ name: "Ben's Table" });
    const { players: otherPlayers } = await app
      .callerFor("user_ben")
      .group.get({ groupId: otherGroup.id });
    const stranger = otherPlayers[0]!;

    const lineUp = (ids: string[]) =>
      ids.map((playerId) => ({ playerId, finalScore: null }));
    const furthestAheadZone = "Pacific/Kiritimati";
    const furthestBehindZone = "Pacific/Pago_Pago";
    const valid = {
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: lineUp([anaId, cemId]),
      winnerPlayerId: anaId,
    };

    const invalidGames = {
      "too few Players": {
        ...valid,
        players: lineUp([anaId, cemId].slice(0, MIN_PLAYERS - 1)),
      },
      "too many Players": {
        ...valid,
        players: lineUp([anaId, ...guests.map((guest) => guest.id)]),
      },
      "the same Player twice": {
        ...valid,
        players: lineUp([anaId, cemId, cemId]),
      },
      "a Winner who didn't play": { ...valid, winnerPlayerId: guests[0]!.id },
      "a date in the future for the recorder": {
        ...valid,
        timeZone: furthestBehindZone,
        playedOn: todayIn(furthestAheadZone),
      },
      "an unknown time zone": { ...valid, timeZone: "Mars/Olympus_Mons" },
      "a negative Final Score": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: 10 },
          { playerId: cemId, finalScore: -1 },
        ],
      },
      "a Final Score over the maximum": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: MAX_FINAL_SCORE + 1 },
          { playerId: cemId, finalScore: 7 },
        ],
      },
      "a Player outscoring the Winner": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: 8 },
          { playerId: cemId, finalScore: 10 },
        ],
      },
      "a Player tying with the Winner": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: 10 },
          { playerId: cemId, finalScore: 10 },
        ],
      },
      "a fractional Final Score": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: 10 },
          { playerId: cemId, finalScore: 7.5 },
        ],
      },
      "a Player from another Group": {
        ...valid,
        players: lineUp([anaId, stranger.id]),
      },
    };

    for (const [problem, game] of Object.entries(invalidGames)) {
      await expect(asAna.game.record(game), problem).rejects.toMatchObject({
        code: "BAD_REQUEST",
      });
    }
    expect(await asAna.game.list({ groupId })).toEqual([]);
  });

  it("accepts today's Game wherever the recorder is, even a day ahead of UTC", async () => {
    const furthestAheadZone = "Pacific/Kiritimati";
    const playedOn = todayIn(furthestAheadZone);

    await app.callerFor("user_ana").game.record({
      groupId,
      timeZone: furthestAheadZone,
      playedOn,
      players: [
        { playerId: anaId, finalScore: MAX_FINAL_SCORE },
        { playerId: cemId, finalScore: 0 },
      ],
      winnerPlayerId: anaId,
    });

    expect(
      await app.callerFor("user_ana").game.list({ groupId }),
    ).toMatchObject([{ playedOn }]);
  });

  it("keeps people outside the Group, and people not signed in, from recording Games or reading the history", async () => {
    const game = {
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: [
        { playerId: anaId, finalScore: null },
        { playerId: cemId, finalScore: null },
      ],
      winnerPlayerId: cemId,
    };
    await app.callerFor("user_cem").game.record(game);

    const outsider = app.callerFor("user_dan");
    const anonymous = app.anonymousCaller();
    await expect(outsider.game.record(game)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(outsider.game.list({ groupId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(anonymous.game.record(game)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(anonymous.game.list({ groupId })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });

    expect(await app.callerFor("user_ana").game.list({ groupId })).toHaveLength(
      1,
    );
  });
});
