import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LeaderboardBoard } from "~/components/app/leaderboard-board";
import { type LeaderboardEntry } from "~/server/domain/stats";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

function entry(
  rank: number,
  name: string,
  wins: number,
  games: number,
): LeaderboardEntry {
  return {
    rank,
    player: member(name),
    wins,
    games,
    winRate: wins / games,
  };
}

const entries = [
  entry(1, "Cem Kaya", 14, 31),
  entry(2, "Deniz", 11, 29),
  entry(3, "Ahmet", 1, 1),
  entry(4, "Burak", 9, 30),
  entry(5, "Elif Demir", 5, 22),
  entry(6, "Elif Şahin", 5, 22),
];

function visibleText(element: Element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const texts: string[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode.textContent ?? "");
  return texts.join(" ").replace(/\s+/g, " ").trim();
}

function podium() {
  return screen.getByRole("list", { name: "Podium" });
}

function spots() {
  return within(podium()).getAllByRole("listitem").map(visibleText);
}

function tableRows() {
  return within(screen.getByRole("list", { name: "From 4th" }))
    .getAllByRole("listitem")
    .map(visibleText);
}

const tieBreakNote = "Level on wins? Head-to-Head decides, then Win Rate.";

describe("Leaderboard board", () => {
  it("stands the top three on a podium with their wins, Games and Win Rate", () => {
    renderWithApp(<LeaderboardBoard entries={entries} />);

    expect(spots()).toEqual([
      "CK Cem 14 wins 31 Games · 45% 1",
      "D Deniz 11 wins 29 Games · 38% 2",
      "A Ahmet 1 win 1 Game · 100% 3",
    ]);
  });

  it("crowns the leader only", () => {
    renderWithApp(<LeaderboardBoard entries={entries} />);

    const [leader, second] = within(podium()).getAllByRole("listitem");
    expect(within(leader!).getByRole("img", { name: "Leader" })).toBeVisible();
    expect(within(second!).queryByRole("img")).not.toBeInTheDocument();
  });

  it("lists everyone from 4th down in the table, by short name", () => {
    renderWithApp(<LeaderboardBoard entries={entries} />);

    expect(tableRows()).toEqual([
      "4 B Burak 9 30 30%",
      "5 ED Elif D. 5 22 23%",
      "6 EŞ Elif Ş. 5 22 23%",
    ]);
    expect(screen.queryAllByRole("img", { name: "Leader" })).toHaveLength(1);
  });

  it("explains how Players level on wins are ordered", () => {
    renderWithApp(<LeaderboardBoard entries={entries} />);

    expect(screen.getByText(tieBreakNote)).toBeVisible();
  });

  it("shows empty places when fewer than three Players have played", () => {
    renderWithApp(<LeaderboardBoard entries={entries.slice(0, 2)} />);

    expect(spots()).toEqual([
      "CK Cem 14 wins 31 Games · 45% 1",
      "D Deniz 11 wins 29 Games · 38% 2",
    ]);
    expect(screen.getAllByText("—")).toHaveLength(1);
    expect(
      screen.queryByRole("list", { name: "From 4th" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(tieBreakNote)).toBeVisible();
  });

  it("leaves out the tie-break note with only one Player", () => {
    renderWithApp(<LeaderboardBoard entries={entries.slice(0, 1)} />);

    expect(screen.getAllByText("—")).toHaveLength(2);
    expect(screen.queryByText(tieBreakNote)).not.toBeInTheDocument();
  });

  it("opens Player pages from the podium and the table when given a Group", () => {
    renderWithApp(<LeaderboardBoard entries={entries} linkGroupId="g1" />);

    expect(
      screen.getByRole("link", {
        name: "1. Cem Kaya: 14 wins, 31 Games, 45% Win Rate",
      }),
    ).toHaveAttribute("href", "/groups/g1/players/cem kaya?from=leaderboard");
    expect(
      screen.getByRole("link", {
        name: "4. Burak: 9 wins, 30 Games, 30% Win Rate",
      }),
    ).toHaveAttribute("href", "/groups/g1/players/burak?from=leaderboard");
  });

  it("reads out a single win and Game in the singular", () => {
    renderWithApp(<LeaderboardBoard entries={entries} />);

    expect(
      screen.getByRole("group", {
        name: "3. Ahmet: 1 win, 1 Game, 100% Win Rate",
      }),
    ).toBeVisible();
  });

  it("has nothing to tap without a Group", () => {
    renderWithApp(<LeaderboardBoard entries={entries} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("marks the viewer on the podium and in the table", () => {
    renderWithApp(
      <LeaderboardBoard
        entries={entries}
        linkGroupId="g1"
        viewerPlayerId="ahmet"
      />,
    );

    expect(screen.getByRole("link", { name: /^3\. Ahmet/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(
      screen.getByRole("link", { name: /^4\. Burak/ }),
    ).not.toHaveAttribute("aria-current");
  });
});
