import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeadToHead } from "~/components/app/head-to-head";
import { type RecordedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { type HeadToHeadRecord } from "~/server/domain/stats";
import { fakeRouter } from "@tests/support/fakes";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

const ana = member("Ana Santos");
const cem = member("Cem Yılmaz");
const elifD = member("Elif Demir");
const elifS = member("Elif Şahin");
const sara: DisplayedPlayer = {
  id: "sara",
  name: "Sara",
  imageUrl: null,
  role: "guest",
};
const players = [ana, cem, elifD, elifS, sara];

function game(
  id: string,
  playedOn: string,
  lineUp: DisplayedPlayer[],
  winner: DisplayedPlayer,
): RecordedGame {
  return {
    id,
    playedOn,
    players: lineUp.map((player) => ({
      ...player,
      finalScore: null,
      isWinner: player.id === winner.id,
    })),
  };
}

const anaVsCem: HeadToHeadRecord = {
  wins: 2,
  losses: 1,
  draws: 1,
  sharedGames: [
    game("g4", "2025-12-14", [ana, cem], ana),
    game("g3", "2025-12-07", [ana, cem, sara], sara),
    game("g2", "2025-11-30", [cem, ana], cem),
    game("g1", "2025-10-26", [ana, cem, elifD], ana),
  ],
};

function strip(name: "Player 1" | "Player 2") {
  return screen.getByRole("radiogroup", { name });
}

describe("HeadToHead", () => {
  it("opens with you as Player 1 and asks for a second Player", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={null}
        record={null}
      />,
    );

    expect(
      within(strip("Player 1")).getByRole("radio", { name: "Ana Santos" }),
    ).toBeChecked();
    expect(
      within(strip("Player 2")).getByRole("radio", { name: "Ana Santos" }),
    ).toBeDisabled();
    expect(screen.getByText("Pick a second Player")).toBeInTheDocument();
    expect(
      screen.getByText("See how Ana does against them."),
    ).toBeInTheDocument();
  });

  it("lists every Player in both strips by short name", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={null}
        record={null}
      />,
    );

    expect(
      within(strip("Player 2"))
        .getAllByRole("radio")
        .map((radio) => radio.textContent),
    ).toEqual(["ASAna", "CYCem", "EDElif D.", "EŞElif Ş.", "SSara"]);
  });

  it("puts the picked pair in the URL without adding to the history", async () => {
    const { user } = renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={null}
        record={null}
      />,
    );

    await user.click(
      within(strip("Player 2")).getByRole("radio", { name: "Cem Yılmaz" }),
    );

    expect(fakeRouter.replace).toHaveBeenCalledWith(
      "/groups/g1/head-to-head?a=ana+santos&b=cem+y%C4%B1lmaz",
      { scroll: false },
    );
  });

  it("swaps Player 1 and Player 2", async () => {
    const { user } = renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={anaVsCem}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Swap Players" }));

    expect(fakeRouter.replace).toHaveBeenCalledWith(
      "/groups/g1/head-to-head?a=cem+y%C4%B1lmaz&b=ana+santos",
      { scroll: false },
    );
  });

  it("keeps Player 1 empty in the URL when swapping a single pick", async () => {
    const { user } = renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={null}
        record={null}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Swap Players" }));

    expect(fakeRouter.replace).toHaveBeenCalledWith(
      "/groups/g1/head-to-head?a=&b=ana+santos",
      { scroll: false },
    );
  });

  it("can't swap while nobody is picked", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={null}
        second={null}
        record={null}
      />,
    );

    expect(screen.getByRole("button", { name: "Swap Players" })).toBeDisabled();
    expect(screen.getByText("Pick two Players")).toBeInTheDocument();
  });

  it("shows the record as wins, draws and wins, crowning the leader", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={anaVsCem}
      />,
    );

    const scoreboard = screen.getByRole("group", { name: "Record" });
    expect(
      within(scoreboard).getByLabelText("Ana: 2 wins"),
    ).toBeInTheDocument();
    expect(within(scoreboard).getByLabelText("1 draw")).toBeInTheDocument();
    expect(
      within(within(scoreboard).getByLabelText("Cem: 1 win")).getByText("win"),
    ).toBeInTheDocument();
    expect(
      within(within(scoreboard).getByLabelText("1 draw")).getByText("draw"),
    ).toBeInTheDocument();
    expect(
      within(scoreboard).getByRole("img", { name: "Leader" }),
    ).toBeInTheDocument();
    expect(within(scoreboard).getByText("4 Shared Games")).toBeInTheDocument();
  });

  it("labels the split bar with each share, so a one-sided bar still reads", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={anaVsCem}
      />,
    );

    const scoreboard = screen.getByRole("group", { name: "Record" });
    expect(within(scoreboard).getByText("Ana 50%")).toBeInTheDocument();
    expect(within(scoreboard).getByText("Draws 25%")).toBeInTheDocument();
    expect(within(scoreboard).getByText("Cem 25%")).toBeInTheDocument();
  });

  it("labels the shares in whole percents that add up to 100", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={{
          wins: 1,
          losses: 1,
          draws: 1,
          sharedGames: anaVsCem.sharedGames.slice(1),
        }}
      />,
    );

    const scoreboard = screen.getByRole("group", { name: "Record" });
    expect(within(scoreboard).getByText("Ana 34%")).toBeInTheDocument();
    expect(within(scoreboard).getByText("Draws 33%")).toBeInTheDocument();
    expect(within(scoreboard).getByText("Cem 33%")).toBeInTheDocument();
  });

  it("crowns nobody when the wins are level", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={{
          wins: 1,
          losses: 1,
          draws: 0,
          sharedGames: [anaVsCem.sharedGames[0]!, anaVsCem.sharedGames[2]!],
        }}
      />,
    );

    expect(
      screen.queryByRole("img", { name: "Leader" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("2 Shared Games")).toBeInTheDocument();
  });

  it("says when two Players haven't played a Game together", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={sara.id}
        record={{ wins: 0, losses: 0, draws: 0, sharedGames: [] }}
      />,
    );

    expect(screen.getByText("No Shared Games yet")).toBeInTheDocument();
    expect(
      screen.getByText("Ana and Sara haven't played a Game together."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("group", { name: "Record" }),
    ).not.toBeInTheDocument();
  });

  it("shows every Shared Game as Recent form from Player 1's side, oldest first, with the newest selected", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={anaVsCem}
      />,
    );

    const dots = within(
      screen.getByRole("group", { name: "Recent form" }),
    ).getAllByRole("button");
    expect(dots.map((dot) => dot.getAttribute("aria-label"))).toEqual([
      "Ana won, Sun 26 Oct 2025",
      "Cem won, Sun 30 Nov 2025",
      "Draw, Sun 7 Dec 2025",
      "Ana won, Sun 14 Dec 2025",
    ]);
    expect(dots.map((dot) => dot.textContent)).toEqual([
      "WOct 25",
      "LNov 25",
      "DDec 25",
      "W",
    ]);
    expect(dots[3]).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Ana's side · newest →")).toBeInTheDocument();

    const card = screen.getByRole("article", { name: "Selected Game" });
    expect(within(card).getByText("Ana won")).toBeInTheDocument();
  });

  it("opens the selected Game's page, remembering the pair to come back to", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={anaVsCem}
      />,
    );

    const card = screen.getByRole("article", { name: "Selected Game" });
    expect(card.closest("a")).toHaveAttribute(
      "href",
      "/groups/g1/games/g4?from=head-to-head&a=ana+santos&b=cem+y%C4%B1lmaz",
    );
  });

  it("shows the Game behind a dot when it is tapped", async () => {
    const { user } = renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={anaVsCem}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Draw, Sun 7 Dec 2025" }),
    );

    expect(
      screen.getByRole("button", { name: "Draw, Sun 7 Dec 2025" }),
    ).toHaveAttribute("aria-pressed", "true");
    const card = screen.getByRole("article", { name: "Selected Game" });
    expect(within(card).getByText("Draw")).toBeInTheDocument();
    expect(within(card).getByText("Sara")).toBeInTheDocument();
  });

  it("names the Winner of the selected Game by their short name", () => {
    renderWithApp(
      <HeadToHead
        groupId="g1"
        players={players}
        first={ana.id}
        second={cem.id}
        record={{
          wins: 0,
          losses: 0,
          draws: 1,
          sharedGames: [game("g5", "2025-12-21", [ana, cem, elifD], elifD)],
        }}
      />,
    );

    const card = screen.getByRole("article", { name: "Selected Game" });
    expect(within(card).getByText("Elif D.")).toBeInTheDocument();
    expect(within(card).queryByText("Elif Demir")).not.toBeInTheDocument();
  });
});
