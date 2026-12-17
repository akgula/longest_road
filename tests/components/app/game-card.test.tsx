import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GameCard } from "~/components/app/game-card";
import { type RecordedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

function game(
  playedOn: string,
  winner: DisplayedPlayer,
  others: DisplayedPlayer[],
): RecordedGame {
  return {
    id: "g1",
    playedOn,
    players: [
      { ...winner, finalScore: null, isWinner: true },
      ...others.map((player) => ({
        ...player,
        finalScore: null,
        isWinner: false,
      })),
    ],
  };
}

describe("GameCard", () => {
  it("shows the Winner by full name with a crown, and the date", () => {
    renderWithApp(
      <GameCard
        game={game("2025-12-14", member("Ana Santos"), [member("Cem Yılmaz")])}
        href="/groups/g1/games/g1?from=games"
      />,
    );

    expect(screen.getByLabelText("Winner")).toBeInTheDocument();
    expect(screen.getByText("Ana Santos")).toBeInTheDocument();
    expect(screen.getByText("Sun 14 Dec 2025")).toHaveAttribute(
      "datetime",
      "2025-12-14",
    );
  });

  it("lists everyone else who played a six-Player Game, without the Winner", () => {
    renderWithApp(
      <GameCard
        game={game("2025-12-14", member("Ana Santos"), [
          member("Cem Yılmaz"),
          member("Elif Demir"),
          member("Deniz"),
          member("Mert"),
          { id: "sara", name: "Sara", imageUrl: null, role: "guest" },
        ])}
        href="/groups/g1/games/g1?from=games"
      />,
    );

    expect(
      screen.getByRole("img", {
        name: "Also played: Cem Yılmaz, Elif Demir, Deniz, Mert, Sara",
      }),
    ).toBeInTheDocument();
  });

  it("opens the Game's page", () => {
    renderWithApp(
      <GameCard
        game={game("2025-12-14", member("Ana Santos"), [member("Cem Yılmaz")])}
        href="/groups/g1/games/g1?from=games"
      />,
    );

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/groups/g1/games/g1?from=games",
    );
  });
});
