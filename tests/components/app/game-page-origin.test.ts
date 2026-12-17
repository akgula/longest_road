import { describe, expect, it } from "vitest";

import {
  gameOriginPath,
  gamePageOrigin,
  gamePath,
  litTab,
} from "~/components/app/game-page-origin";

function searchOf(path: string) {
  return Object.fromEntries(new URL(path, "https://x").searchParams);
}

describe("Game page origins", () => {
  it("brings the back button home to where the Game was opened, across a reload", () => {
    const origins = [
      { from: "games" as const },
      {
        from: "players" as const,
        playerId: "deniz",
        playerFrom: "leaderboard" as const,
      },
      { from: "head-to-head" as const, pair: { first: "ana", second: "cem" } },
    ];

    expect(
      origins.map((origin) =>
        gameOriginPath(
          "g1",
          gamePageOrigin(
            searchOf(gamePath({ groupId: "g1", gameId: "game-1" }, origin)),
          ),
        ),
      ),
    ).toEqual([
      "/groups/g1/games",
      "/groups/g1/players/deniz?from=leaderboard",
      "/groups/g1/head-to-head?a=ana&b=cem",
    ]);
  });

  it("goes back to the Games when the origin is missing or makes no sense", () => {
    expect(gamePageOrigin({})).toEqual({ from: "games" });
    expect(gamePageOrigin({ from: "players" })).toEqual({ from: "games" });
    expect(gamePageOrigin({ from: "elsewhere" })).toEqual({ from: "games" });
  });

  it("keeps the tab the Game was opened from lit", () => {
    const search = (path: string) => new URL(path, "https://x").searchParams;

    expect(litTab(["leaderboard"], search("/"))).toBe("leaderboard");
    expect(litTab(["games"], search("/"))).toBe("games");
    expect(litTab(["games", "game-1"], search("/"))).toBe("games");
    expect(
      litTab(
        ["games", "game-1", "edit"],
        search("/?from=players&player=deniz&via=players"),
      ),
    ).toBe("players");
    expect(
      litTab(["games", "game-1"], search("/?from=head-to-head&a=ana")),
    ).toBe("head-to-head");
  });
});
