import { describe, expect, it } from "vitest";

import { pickedPair } from "~/lib/head-to-head";

const playerIds = new Set(["ana", "cem", "sara"]);
const viewer = "ana";

describe("pickedPair", () => {
  it("starts from you as Player 1 when there is no a", () => {
    expect(pickedPair({}, playerIds, viewer)).toEqual({
      first: "ana",
      second: null,
    });
    expect(pickedPair({ b: "cem" }, playerIds, viewer)).toEqual({
      first: "ana",
      second: "cem",
    });
  });

  it("takes both Players from a and b", () => {
    expect(pickedPair({ a: "cem", b: "sara" }, playerIds, viewer)).toEqual({
      first: "cem",
      second: "sara",
    });
  });

  it("leaves Player 1 empty when a is empty", () => {
    expect(pickedPair({ a: "", b: "cem" }, playerIds, viewer)).toEqual({
      first: null,
      second: "cem",
    });
  });

  it("leaves Player 1 empty when there is no a and you are Player 2", () => {
    expect(pickedPair({ b: "ana" }, playerIds, viewer)).toEqual({
      first: null,
      second: "ana",
    });
  });

  it("treats an id that isn't a Player of this Group as not picked", () => {
    expect(pickedPair({ a: "bob", b: "someone" }, playerIds, viewer)).toEqual({
      first: null,
      second: null,
    });
  });

  it("treats a repeated parameter as not picked", () => {
    expect(
      pickedPair({ a: ["cem", "sara"], b: ["sara", "cem"] }, playerIds, viewer),
    ).toEqual({ first: null, second: null });
  });

  it("never lets a Player face themselves", () => {
    expect(pickedPair({ a: "cem", b: "cem" }, playerIds, viewer)).toEqual({
      first: "cem",
      second: null,
    });
  });
});
