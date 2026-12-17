import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Leaderboard } from "~/components/app/leaderboard";
import { type LeaderboardEntry } from "~/server/domain/stats";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

function entry(
  rank: number,
  name: string,
  wins: number,
  games: number,
): LeaderboardEntry {
  return { rank, player: member(name), wins, games, winRate: wins / games };
}

const entries = [
  entry(1, "Cem Kaya", 9, 20),
  entry(2, "Elif Demir", 4, 18),
  entry(3, "Burak", 3, 9),
  entry(4, "Mert Kaya", 3, 9),
];

const group = { groupId: "g1", groupName: "Sunday Catan" };

describe("Leaderboard tab", () => {
  it("opens a Player's page from the podium and the table, coming from the Leaderboard", () => {
    renderWithApp(
      <Leaderboard
        {...group}
        entries={entries}
        viewerPlayerId="burak"
        canShare={false}
      />,
    );

    expect(screen.getByRole("link", { name: /^1\. Cem Kaya/ })).toHaveAttribute(
      "href",
      "/groups/g1/players/cem kaya?from=leaderboard",
    );
    expect(
      screen.getByRole("link", { name: /^4\. Mert Kaya/ }),
    ).toHaveAttribute("href", "/groups/g1/players/mert kaya?from=leaderboard");
  });

  it("marks the viewer", () => {
    renderWithApp(
      <Leaderboard
        {...group}
        entries={entries}
        viewerPlayerId="burak"
        canShare={false}
      />,
    );

    expect(screen.getByRole("link", { name: /^3\. Burak/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("lets an Admin share the Leaderboard", () => {
    renderWithApp(
      <Leaderboard
        {...group}
        entries={entries}
        viewerPlayerId="burak"
        canShare
      />,
    );

    expect(
      screen.getByRole("button", { name: "Share the Leaderboard" }),
    ).toBeVisible();
  });

  it("doesn't offer sharing to Members who aren't Admins", () => {
    renderWithApp(
      <Leaderboard
        {...group}
        entries={entries}
        viewerPlayerId="burak"
        canShare={false}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Share the Leaderboard" }),
    ).not.toBeInTheDocument();
  });

  it("invites recording the first Game when nobody has played yet, and still lets an Admin share", () => {
    renderWithApp(
      <Leaderboard {...group} entries={[]} viewerPlayerId="burak" canShare />,
    );

    expect(screen.getByText("No Games yet")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Record Game" })).toHaveAttribute(
      "href",
      "/groups/g1/record",
    );
    expect(
      screen.getByRole("button", { name: "Share the Leaderboard" }),
    ).toBeVisible();
  });
});
