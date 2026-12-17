import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlayerPage } from "~/components/app/player-page";
import { type RecordedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { type PlayerSummary } from "~/server/domain/stats";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

const deniz = member("Deniz");
const zeynep: DisplayedPlayer = {
  id: "zeynep",
  name: "Zeynep Kaya",
  imageUrl: null,
  role: "guest",
};

function victory(
  id: string,
  playedOn: string,
  others: DisplayedPlayer[],
): RecordedGame {
  return {
    id,
    playedOn,
    players: [
      { ...deniz, finalScore: null, isWinner: true },
      ...others.map((player) => ({
        ...player,
        finalScore: null,
        isWinner: false,
      })),
    ],
  };
}

const denizSummary: PlayerSummary = {
  player: deniz,
  wins: 7,
  games: 16,
  winRate: 7 / 16,
  victories: [
    victory("g2", "2025-10-05", [member("Mert")]),
    victory("g1", "2025-09-28", [zeynep, member("Cem")]),
  ],
};

describe("PlayerPage", () => {
  it("shows the Player's name, wins, Games and Win Rate", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Deniz" }),
    ).toBeInTheDocument();
    expect(screen.getByText("7").nextSibling).toHaveTextContent("Wins");
    expect(screen.getByText("16").nextSibling).toHaveTextContent("Games");
    expect(screen.getByText("44%").nextSibling).toHaveTextContent("Win Rate");
    expect(screen.queryByText("Guest")).not.toBeInTheDocument();
  });

  it("shows each Victory newest first with its date and who else played", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );

    const medals = screen.getAllByRole("listitem");
    expect(medals).toHaveLength(2);
    expect(medals[0]).toHaveTextContent("Sun 5 Oct 2025");
    expect(
      screen.getByLabelText("Also played: Zeynep Kaya, Cem"),
    ).toBeInTheDocument();
  });

  it("opens a Victory's Game, remembering the way back to this Player", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="leaderboard"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );

    expect(
      screen.getByRole("link", { name: /Sun 5 Oct 2025/ }),
    ).toHaveAttribute(
      "href",
      "/groups/g1/games/g2?from=players&player=deniz&via=leaderboard",
    );
  });

  it("goes back to where the Player was opened from", () => {
    const { unmount } = renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="leaderboard"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );
    expect(screen.getByRole("button", { name: "Leaderboard" })).toHaveAttribute(
      "href",
      "/groups/g1/leaderboard",
    );
    unmount();

    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );
    expect(screen.getByRole("button", { name: "Players" })).toHaveAttribute(
      "href",
      "/groups/g1/players",
    );
  });

  it("marks a Guest, and shows a dash for the Win Rate and an empty Victories box before any Game", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={{
          player: zeynep,
          wins: 0,
          games: 0,
          winRate: null,
          victories: [],
        }}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );

    expect(screen.getByText("Guest")).toBeInTheDocument();
    expect(screen.getByText("–").nextSibling).toHaveTextContent("Win Rate");
    expect(screen.getByText("No victories yet")).toBeInTheDocument();
    expect(
      screen.getByText("Zeynep Kaya's first win will show up here."),
    ).toBeInTheDocument();
  });

  it("opens the Head-to-Head between you and this Player", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Head-to-Head with you" }),
    ).toHaveAttribute("href", "/groups/g1/head-to-head?a=ana&b=deniz");
  });

  it("has no Head-to-Head with you on your own page", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="deniz"
        canInvite={false}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Head-to-Head with you" }),
    ).not.toBeInTheDocument();
  });

  it("offers Invite under Head-to-Head with you when the viewer may invite this Guest", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={{ ...denizSummary, player: zeynep }}
        from="players"
        viewerPlayerId="ana"
        canInvite
      />,
    );

    const buttons = screen
      .getAllByRole("button")
      .map((button) => button.textContent);
    expect(buttons.indexOf("Invite Zeynep Kaya")).toBe(
      buttons.indexOf("Head-to-Head with you") + 1,
    );
  });

  it("has no Invite when the viewer may not invite", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={{ ...denizSummary, player: zeynep }}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Invite Zeynep Kaya" }),
    ).not.toBeInTheDocument();
  });
});
