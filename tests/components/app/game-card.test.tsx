import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GameCard } from "~/components/app/game-card";
import { type Storyline } from "~/lib/storylines";
import { type StoriedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

function game(
  playedOn: string,
  winner: DisplayedPlayer,
  others: DisplayedPlayer[],
  {
    winnerScore = null,
    storylines = [{ kind: "win-count", text: "Ana's 2nd win" }],
  }: { winnerScore?: number | null; storylines?: Storyline[] } = {},
): StoriedGame {
  return {
    id: "g1",
    playedOn,
    number: 6,
    storylines,
    players: [
      { ...winner, finalScore: winnerScore, isWinner: true },
      ...others.map((player) => ({
        ...player,
        finalScore: null,
        isWinner: false,
      })),
    ],
  };
}

const sixStorylines: Storyline[] = [
  { kind: "streak-broken", text: "Ended Cem's 2-game run" },
  { kind: "debut-win", text: "Won on debut" },
  { kind: "revenge", text: "Revenge on Cem" },
  { kind: "close-game", text: "Won by 1 point" },
  { kind: "debut", text: "Deniz's first game" },
  { kind: "debut", text: "Mert's first game" },
];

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

  it("shows the Game's number, the Winner's Final Score and how many played", () => {
    renderWithApp(
      <GameCard
        game={game(
          "2025-12-14",
          member("Ana Santos"),
          [member("Cem"), member("Deniz")],
          {
            winnerScore: 15,
          },
        )}
        href="/groups/g1/games/g1?from=games"
      />,
    );

    expect(screen.getByText("#6")).toBeInTheDocument();
    expect(screen.getByText("15 VP · 3 players")).toBeInTheDocument();
  });

  it("leaves out the VP when the Winner has no Final Score", () => {
    renderWithApp(
      <GameCard
        game={game("2025-12-14", member("Ana Santos"), [member("Cem")])}
        href="/groups/g1/games/g1?from=games"
      />,
    );

    expect(screen.getByText("2 players")).toBeInTheDocument();
  });

  it("shows at most four Storyline tags, then how many more", () => {
    renderWithApp(
      <GameCard
        game={game("2025-12-14", member("Ana Santos"), [member("Cem")], {
          storylines: sixStorylines,
        })}
        href="/groups/g1/games/g1?from=games"
      />,
    );

    const tags = screen.getByRole("list", { name: "Storylines" });
    expect(
      within(tags)
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual([
      "Ended Cem's 2-game run",
      "Won on debut",
      "Revenge on Cem",
      "Won by 1 point",
    ]);
    expect(within(tags).getByText("+2")).toBeInTheDocument();
  });

  it("opens a tag's bubble from its icon, which sits beside the link rather than in it", async () => {
    const { user } = renderWithApp(
      <GameCard
        game={game("2025-12-14", member("Ana Santos"), [member("Cem")], {
          storylines: sixStorylines,
        })}
        href="/groups/g1/games/g1?from=games"
      />,
    );

    const icon = screen.getByRole("button", { name: "Revenge on Cem" });
    expect(screen.getByRole("link")).not.toContainElement(icon);
    await user.click(icon);

    expect(await screen.findByRole("dialog")).toHaveTextContent(
      "Revenge on Cem",
    );
  });
});
