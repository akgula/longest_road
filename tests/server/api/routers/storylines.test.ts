import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "@tests/support/test-app";

const ana = { name: "Ana Santos", imageUrl: "https://img.clerk.com/x" };
const ben = { name: "Ben Okafor", imageUrl: "https://img.clerk.com/x" };
const timeZone = "Europe/London";

describe("Storyline tags on Games", () => {
  let app: TestApp;
  let groupId: string;
  let anaId: string;
  let benId: string;

  beforeAll(async () => {
    app = await createTestApp({ user_ana: ana, user_ben: ben });
  });

  beforeEach(async () => {
    await app.reset();
    groupId = (
      await app.callerFor("user_ana").group.create({ name: "Catan Sundays" })
    ).id;
    await app.addMember(groupId, { userId: "user_ben", role: "member" });
    const { players } = await app.callerFor("user_ana").group.get({ groupId });
    anaId = players.find((player) => player.name === ana.name)!.id;
    benId = players.find((player) => player.name === ben.name)!.id;
  });

  function record(playedOn: string, winnerPlayerId: string) {
    return app.callerFor("user_ana").game.record({
      groupId,
      timeZone,
      playedOn,
      players: [
        { playerId: anaId, finalScore: null },
        { playerId: benId, finalScore: null },
      ],
      winnerPlayerId,
    });
  }

  async function storyOf() {
    return (await app.callerFor("user_ben").game.list({ groupId })).map(
      (game) => ({
        number: game.number,
        storylines: game.storylines.map((storyline) => storyline.text),
      }),
    );
  }

  it("numbers Games by date and tells each story once, from the Games before it when it was recorded", async () => {
    await record("2026-12-06", anaId);
    await record("2026-12-01", anaId);
    await record("2026-12-03", anaId);

    expect(await storyOf()).toEqual([
      { number: 3, storylines: ["First win!"] },
      { number: 2, storylines: ["2nd win in a row"] },
      { number: 1, storylines: ["First win!"] },
    ]);
  });

  it("retells only the corrected Game, and leaves the others' stories when one is deleted", async () => {
    const first = await record("2026-12-01", anaId);
    const second = await record("2026-12-03", anaId);
    await record("2026-12-06", anaId);

    await app.callerFor("user_ana").game.update({
      groupId,
      gameId: second.id,
      timeZone,
      playedOn: "2026-12-03",
      players: [
        { playerId: anaId, finalScore: null },
        { playerId: benId, finalScore: null },
      ],
      winnerPlayerId: benId,
    });
    expect(await storyOf()).toEqual([
      { number: 3, storylines: ["3rd win in a row"] },
      { number: 2, storylines: ["First win!"] },
      { number: 1, storylines: ["First win!"] },
    ]);

    await app.callerFor("user_ana").game.delete({ groupId, gameId: first.id });
    expect(await storyOf()).toEqual([
      { number: 2, storylines: ["3rd win in a row"] },
      { number: 1, storylines: ["First win!"] },
    ]);
  });

  it("gives a single Game its number and story too", async () => {
    await record("2026-12-01", benId);
    const { id } = await record("2026-12-03", benId);

    const { game } = await app
      .callerFor("user_ana")
      .game.get({ groupId, gameId: id });

    expect(game.number).toBe(2);
    expect(game.storylines).toEqual([
      { kind: "streak", text: "2nd win in a row" },
    ]);
  });

  it("tells the stories of Games recorded before Storylines were stored", async () => {
    await record("2026-12-01", anaId);
    await record("2026-12-03", anaId);
    await app.forgetStorylines();

    expect(await storyOf()).toEqual([
      { number: 2, storylines: ["2nd win in a row"] },
      { number: 1, storylines: ["First win!"] },
    ]);
  });
});
