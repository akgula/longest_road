import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Leaderboard } from "~/components/app/leaderboard";
import { type Standing } from "~/server/domain/stats";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

function standing(
  rank: number,
  name: string,
  wins: number,
  games: number,
): Standing {
  return {
    rank,
    player: member(name),
    wins,
    games,
    winRate: wins / games,
  };
}

const standings = [
  standing(1, "Cem Yılmaz", 9, 20),
  standing(2, "Elif Demir", 4, 18),
  standing(3, "Burak", 3, 9),
  standing(3, "Mert Kaya", 3, 9),
  standing(5, "Elif Şahin", 0, 3),
];

function visibleText(element: Element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const texts: string[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode.textContent ?? "");
  return texts.join(" ").replace(/\s+/g, " ").trim();
}

function rows() {
  return screen.getAllByRole("listitem").map(visibleText);
}

describe("Leaderboard", () => {
  it("lists each Player by first name with their rank, wins, Games and rounded Win Rate", () => {
    renderWithApp(
      <Leaderboard groupId="g1" standings={standings} viewerPlayerId="burak" />,
    );

    expect(rows()).toEqual([
      expect.stringMatching(/^CY Cem 9 20 45%$/),
      expect.stringMatching(/^2 ED Elif D\. 4 18 22%$/),
      expect.stringMatching(/^3 B Burak 3 9 33%$/),
      expect.stringMatching(/^3 MK Mert 3 9 33%$/),
      expect.stringMatching(/^5 EŞ Elif Ş\. 0 3 0%$/),
    ]);
  });

  it("crowns the leader in place of the rank", () => {
    renderWithApp(
      <Leaderboard groupId="g1" standings={standings} viewerPlayerId="burak" />,
    );

    const leader = screen.getAllByRole("listitem")[0]!;
    expect(within(leader).getByRole("img", { name: "1" })).toBeInTheDocument();
  });

  it("opens a Player's page from their row, coming from the Leaderboard", () => {
    renderWithApp(
      <Leaderboard groupId="g1" standings={standings} viewerPlayerId="burak" />,
    );

    expect(screen.getByRole("link", { name: /Burak/ })).toHaveAttribute(
      "href",
      "/groups/g1/players/burak?from=leaderboard",
    );
  });

  it("marks the viewer's own row", () => {
    renderWithApp(
      <Leaderboard groupId="g1" standings={standings} viewerPlayerId="burak" />,
    );

    expect(screen.getByRole("link", { name: /Burak/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("invites recording the first Game when nobody has played yet", () => {
    renderWithApp(
      <Leaderboard groupId="g1" standings={[]} viewerPlayerId="burak" />,
    );

    expect(screen.getByText("No Games yet")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Record Game" })).toHaveAttribute(
      "href",
      "/groups/g1/record",
    );
  });
});
