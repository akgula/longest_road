import { describe, expect, it } from "vitest";

import { GUEST_COLOURS, guestColourOf } from "~/lib/guest-colours";

const guestIds = [
  "0f8b6a3e-3c1d-4b8e-9a51-6d2c7e4f1a90",
  "5b2e9c71-8f4a-4d3b-a6e0-1c9d8b7a6f52",
  "9e4d1f28-6a7b-4c5d-8e3f-2b1a0c9d8e76",
  "c3a7e5b1-2d9f-4e8a-b7c6-5f4e3d2c1b0a",
  "e81f4c6d-7b2a-4f9e-8d3c-a5b6c7d8e9f0",
  "27d9b3e4-1f6c-4a8b-9e2d-3c4b5a6f7e81",
];

describe("guestColourOf", () => {
  it("gives a Guest the same colour every time", () => {
    for (const id of guestIds) {
      expect(guestColourOf(id)).toBe(guestColourOf(id));
      expect(GUEST_COLOURS).toContain(guestColourOf(id));
    }
  });

  it("spreads Guests across the colours", () => {
    expect(new Set(guestIds.map(guestColourOf)).size).toBeGreaterThan(2);
  });
});
