import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { MAX_FINAL_SCORE } from "~/lib/game-rules";
import { todayIn } from "~/lib/played-on";
import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/ana" };
const ben = { name: "Ben Okafor", imageUrl: "https://img.clerk.com/ben" };
const cem = { name: "Cem Yılmaz", imageUrl: "https://img.clerk.com/cem" };
const dan = { name: "Dan Weiss", imageUrl: "https://img.clerk.com/dan" };
const timeZone = "Europe/London";

describe("Correcting Games", () => {
  let app: TestApp;
  let groupId: string;
  let anaId: string;
  let benId: string;
  let cemId: string;
  let gameId: string;

  beforeAll(async () => {
    app = await createTestApp({
      user_ana: ana,
      user_ben: ben,
      user_cem: cem,
      user_dan: dan,
    });
  });

  beforeEach(async () => {
    await app.reset();
    groupId = (
      await app.callerFor("user_ana").group.create({ name: "Catan Sundays" })
    ).id;
    await app.addMember(groupId, { userId: "user_ben", role: "admin" });
    await app.addMember(groupId, { userId: "user_cem", role: "member" });
    const { players } = await app.callerFor("user_ana").group.get({ groupId });
    anaId = players.find((player) => player.name === ana.name)!.id;
    benId = players.find((player) => player.name === ben.name)!.id;
    cemId = players.find((player) => player.name === cem.name)!.id;

    gameId = (
      await app.callerFor("user_cem").game.record({
        groupId,
        timeZone,
        playedOn: "2026-12-06",
        players: [
          { playerId: anaId, finalScore: 8 },
          { playerId: cemId, finalScore: 10 },
        ],
        winnerPlayerId: cemId,
      })
    ).id;
  });

  const corrected = () => ({
    groupId,
    gameId,
    timeZone,
    playedOn: "2026-12-05",
    players: [
      { playerId: anaId, finalScore: 10 },
      { playerId: benId, finalScore: null },
      { playerId: cemId, finalScore: 9 },
    ],
    winnerPlayerId: anaId,
  });

  it("shows any Member one Game, Winner first, and tells them whether they can correct it", async () => {
    const asOwner = await app
      .callerFor("user_ana")
      .game.get({ groupId, gameId });
    const asAdmin = await app
      .callerFor("user_ben")
      .game.get({ groupId, gameId });
    const asMember = await app
      .callerFor("user_cem")
      .game.get({ groupId, gameId });

    expect(asMember.game).toEqual({
      id: gameId,
      playedOn: "2026-12-06",
      number: 1,
      storylines: [{ kind: "first-win", text: "First win!" }],
      players: [
        expect.objectContaining({ id: cemId, isWinner: true, finalScore: 10 }),
        expect.objectContaining({ id: anaId, isWinner: false, finalScore: 8 }),
      ],
    });
    expect(asOwner.canCorrect).toBe(true);
    expect(asAdmin.canCorrect).toBe(true);
    expect(asMember.canCorrect).toBe(false);
  });

  it("lets an Admin change every field of a Game", async () => {
    await app.callerFor("user_ben").game.update(corrected());

    const { game } = await app
      .callerFor("user_cem")
      .game.get({ groupId, gameId });
    expect(game).toEqual({
      id: gameId,
      playedOn: "2026-12-05",
      number: 1,
      storylines: [
        { kind: "first-win", text: "First win!" },
        { kind: "close-game", text: "Won by 1 point" },
      ],
      players: [
        expect.objectContaining({ id: anaId, isWinner: true, finalScore: 10 }),
        expect.objectContaining({ id: cemId, isWinner: false, finalScore: 9 }),
        expect.objectContaining({
          id: benId,
          isWinner: false,
          finalScore: null,
        }),
      ],
    });
  });

  it("lets an Admin delete a Game", async () => {
    await app.callerFor("user_ana").game.delete({ groupId, gameId });

    expect(await app.callerFor("user_cem").game.list({ groupId })).toEqual([]);
    await expect(
      app.callerFor("user_cem").game.get({ groupId, gameId }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("keeps a Game's place among Games on the same date when it is edited", async () => {
    const later = await app.callerFor("user_ana").game.record({
      groupId,
      timeZone,
      playedOn: "2026-12-06",
      players: [
        { playerId: anaId, finalScore: null },
        { playerId: benId, finalScore: null },
      ],
      winnerPlayerId: benId,
    });

    await app
      .callerFor("user_ana")
      .game.update({ ...corrected(), playedOn: "2026-12-06" });

    const history = await app.callerFor("user_ana").game.list({ groupId });
    expect(history.map((game) => game.id)).toEqual([later.id, gameId]);
  });

  it("refuses edits and deletes from Members who aren't Admins, and changes nothing", async () => {
    const asCem = app.callerFor("user_cem");

    await expect(asCem.game.update(corrected())).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(asCem.game.delete({ groupId, gameId })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });

    expect((await asCem.game.get({ groupId, gameId })).game).toMatchObject({
      playedOn: "2026-12-06",
      players: [{ id: cemId, isWinner: true }, { id: anaId }],
    });
  });

  it("keeps people outside the Group away from its Games", async () => {
    const outsider = app.callerFor("user_dan");

    await expect(outsider.game.get({ groupId, gameId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(outsider.game.update(corrected())).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(
      outsider.game.delete({ groupId, gameId }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(
      app.anonymousCaller().game.get({ groupId, gameId }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("doesn't find a Game through another Group, even for its Admin", async () => {
    const asBen = app.callerFor("user_ben");
    const otherGroupId = (await asBen.group.create({ name: "Ben's Table" })).id;
    const elsewhere = { groupId: otherGroupId, gameId };
    const { players: benTable } = await asBen.group.get(elsewhere);
    const guest = await asBen.player.createGuest({
      groupId: otherGroupId,
      name: "Sara",
    });

    await expect(asBen.game.get(elsewhere)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(
      asBen.game.update({
        ...corrected(),
        ...elsewhere,
        players: [
          { playerId: benTable[0]!.id, finalScore: null },
          { playerId: guest.id, finalScore: null },
        ],
        winnerPlayerId: guest.id,
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(asBen.game.delete(elsewhere)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    expect(await app.callerFor("user_ana").game.list({ groupId })).toHaveLength(
      1,
    );
  });

  it("says a Game that doesn't exist isn't found", async () => {
    const asAna = app.callerFor("user_ana");
    await asAna.game.delete({ groupId, gameId });

    await expect(asAna.game.update(corrected())).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(asAna.game.delete({ groupId, gameId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("applies the same rules as recording, and keeps the Game as it was", async () => {
    const asAna = app.callerFor("user_ana");
    const otherGroupId = (
      await app.callerFor("user_dan").group.create({ name: "Dan's Table" })
    ).id;
    const { players: otherPlayers } = await app
      .callerFor("user_dan")
      .group.get({ groupId: otherGroupId });
    const valid = corrected();

    const invalidEdits = {
      "too few Players": {
        ...valid,
        players: [{ playerId: anaId, finalScore: null }],
      },
      "the same Player twice": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: null },
          { playerId: anaId, finalScore: null },
        ],
      },
      "a Winner who didn't play": {
        ...valid,
        players: [
          { playerId: benId, finalScore: null },
          { playerId: cemId, finalScore: null },
        ],
      },
      "a date in the future": {
        ...valid,
        timeZone: "Pacific/Pago_Pago",
        playedOn: todayIn("Pacific/Kiritimati"),
      },
      "a Final Score over the maximum": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: MAX_FINAL_SCORE + 1 },
          { playerId: cemId, finalScore: null },
        ],
      },
      "a Player from another Group": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: null },
          { playerId: otherPlayers[0]!.id, finalScore: null },
        ],
      },
      "a Player outscoring the Winner": {
        ...valid,
        players: [
          { playerId: anaId, finalScore: 9 },
          { playerId: cemId, finalScore: 10 },
        ],
      },
    };

    for (const [problem, edit] of Object.entries(invalidEdits)) {
      await expect(asAna.game.update(edit), problem).rejects.toMatchObject({
        code: "BAD_REQUEST",
      });
    }
    expect((await asAna.game.get({ groupId, gameId })).game).toMatchObject({
      playedOn: "2026-12-06",
      players: [
        { id: cemId, isWinner: true, finalScore: 10 },
        { id: anaId, finalScore: 8 },
      ],
    });
  });
});
