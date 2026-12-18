import { describe, expect, it } from "vitest";

import { storiesOf } from "~/lib/storylines";
import { type RecordedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { member } from "@tests/support/players";

const ana = member("Ana");
const ben = member("Ben");
const cem = member("Cem");
const dan = member("Dan");

let nextId = 0;

function game(
  winner: DisplayedPlayer,
  others: DisplayedPlayer[],
  scores: Record<string, number> = {},
): RecordedGame {
  nextId += 1;
  return {
    id: `game-${nextId}`,
    playedOn: "2026-12-01",
    players: [winner, ...others].map((player) => ({
      ...player,
      finalScore: scores[player.id] ?? null,
      isWinner: player === winner,
    })),
  };
}

function texts(history: RecordedGame[]) {
  const stories = storiesOf(history);
  return history
    .map((played) => stories.get(played.id)?.storylines ?? [])
    .map((storylines) => storylines.map((storyline) => storyline.text));
}

function lastTexts(history: RecordedGame[]) {
  return texts(history).at(-1);
}

describe("storiesOf", () => {
  it("numbers each Game in date order, oldest first", () => {
    const history = [game(ana, [ben]), game(ben, [ana]), game(ana, [ben])];

    const stories = storiesOf(history);

    expect(history.map((played) => stories.get(played.id)?.number)).toEqual([
      1, 2, 3,
    ]);
  });

  it("falls back to the Winner's win count when nothing else applies", () => {
    expect(
      lastTexts([
        game(ana, [ben, cem]),
        game(ben, [ana, cem]),
        game(cem, [ana, ben]),
        game(ana, [ben, cem]),
      ]),
    ).toEqual(["Ana's 2nd win"]);
  });

  it("names Players by the app's short names, which tell same-named Players apart", () => {
    const ahmetA = { ...member("Ahmet Akgul"), id: "ahmet-a" };
    const ahmetB = { ...member("Ahmet Bulut"), id: "ahmet-b" };
    const cemYilmaz = member("Cem Yılmaz");

    expect(
      lastTexts([
        game(ahmetA, [ahmetB, cemYilmaz]),
        game(cemYilmaz, [ahmetA, ahmetB]),
        game(ahmetB, [ahmetA, cemYilmaz]),
        game(cemYilmaz, [ahmetA, ahmetB]),
        game(ahmetB, [ahmetA, cemYilmaz]),
      ]),
    ).toEqual(["Ahmet B.'s 2nd win"]);
  });

  it("counts a win streak across the Winner's own Games, ignoring Games they missed", () => {
    expect(
      lastTexts([
        game(cem, [ana, ben]),
        game(ana, [ben, cem]),
        game(ben, [cem]),
        game(ana, [ben, cem]),
        game(ana, [ben, cem]),
      ]),
    ).toEqual(["3rd win in a row"]);
  });

  it("tells when the Winner ended someone's run, naming the longest run", () => {
    expect(
      lastTexts([
        game(dan, [ana]),
        game(ben, [ana, cem, dan]),
        game(ben, [ana, cem]),
        game(ben, [ana, cem]),
        game(cem, [ana]),
        game(cem, [ana]),
        game(dan, [ana, ben, cem]),
      ]),
    ).toEqual(["Ended Ben's 3-game run"]);
  });

  it("marks debuts, but not in the Group's first Game, where everyone debuts", () => {
    const history = [
      game(ana, [ben]),
      game(cem, [ana, ben, dan]),
      game(ben, [ana, cem, dan]),
    ];

    expect(texts(history)).toEqual([
      ["First win!"],
      ["Won on debut", "Dan's first game"],
      ["First win!"],
    ]);
  });

  it("tells when a win ends a drought of five or more Games, counting this one", () => {
    const fiveWithoutAWin = [
      game(ben, [ana, cem, dan]),
      game(cem, [ana, ben, dan]),
      game(ben, [ana, cem, dan]),
      game(cem, [ana, ben, dan]),
      game(ben, [ana, cem, dan]),
    ];

    expect(
      lastTexts([
        game(ana, [ben, cem]),
        ...fiveWithoutAWin,
        game(ana, [ben, cem]),
      ]),
    ).toEqual(["First win in 6 games"]);
    expect(lastTexts([...fiveWithoutAWin, game(dan, [ben, cem])])).toEqual([
      "First win!",
    ]);
    expect(
      lastTexts([
        game(ana, [ben]),
        ...fiveWithoutAWin.slice(1),
        game(ana, [ben]),
      ]),
    ).toEqual(["Ana's 2nd win"]);
  });

  it("calls it revenge only on someone who won their last two or more Shared Games", () => {
    expect(
      lastTexts([
        game(ana, [ben, cem, dan]),
        game(ben, [ana, cem]),
        game(cem, [ben, dan]),
        game(ben, [ana, dan]),
        game(ana, [ben, dan]),
      ]),
    ).toEqual(["Revenge on Ben"]);
    expect(
      lastTexts([game(ana, [ben]), game(ben, [ana]), game(ana, [ben])]),
    ).toEqual(["Ana's 2nd win"]);
    expect(
      lastTexts([
        game(ana, [ben]),
        game(ben, [ana]),
        game(ben, [ana]),
        game(ana, [ben]),
      ]),
    ).toEqual(["Ended Ben's 2-game run"]);
  });

  it("tells close Games and blowouts by the Winner's lead over the next recorded Final Score", () => {
    const opener = game(cem, [ana, ben]);

    expect(
      lastTexts([opener, game(ana, [ben, cem], { ana: 10, ben: 9, cem: 4 })]),
    ).toEqual(["First win!", "Won by 1 point"]);
    expect(
      lastTexts([opener, game(ana, [ben, cem], { ana: 12, ben: 7 })]),
    ).toEqual(["First win!", "Won by 5"]);
    expect(
      lastTexts([opener, game(ana, [ben, cem], { ana: 10, ben: 8 })]),
    ).toEqual(["First win!"]);
    expect(lastTexts([opener, game(ana, [ben, cem], { ben: 9 })])).toEqual([
      "First win!",
    ]);
    expect(lastTexts([opener, game(ana, [ben, cem], { ana: 10 })])).toEqual([
      "First win!",
    ]);
  });

  it("celebrates win milestones first, and the Group's milestone Games", () => {
    const alternating = Array.from({ length: 8 }, () => [
      game(ana, [ben]),
      game(ben, [ana]),
    ]).flat();
    const tenthWin = [...alternating, game(ana, [ben]), game(ana, [ben])];
    const rotating = Array.from({ length: 50 }, (_, n) => {
      const [winner, ...others] = [ana, ben, cem].map(
        (_player, k, trio) => trio[(n + k) % 3]!,
      );
      return game(winner!, others);
    });

    expect(lastTexts(tenthWin)).toEqual(["Ana's 10th win", "2nd win in a row"]);
    expect(
      storiesOf(tenthWin).get(tenthWin.at(-1)!.id)?.storylines[0]?.kind,
    ).toBe("win-milestone");
    expect(lastTexts(rotating)).toEqual(["Group's 50th game"]);
  });
});
