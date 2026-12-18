import { screen, waitFor, within } from "@testing-library/react";
import { TRPCError } from "@trpc/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type GamePageOrigin } from "~/components/app/game-page-origin";
import { GamePage } from "~/components/app/game-page";
import { type StoriedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { fakeRouter } from "@tests/support/fakes";
import { member } from "@tests/support/players";
import { renderWithApp, type FakeProcedures } from "@tests/support/render";

const ahmet = member("Ahmet");
const cem = member("Cem");
const deniz = member("Deniz");
const mert: DisplayedPlayer = {
  id: "mert",
  name: "Mert",
  imageUrl: null,
  role: "guest",
};

const scored: StoriedGame = {
  id: "game-1",
  playedOn: "2026-12-16",
  number: 6,
  storylines: [
    { kind: "streak-broken", text: "Ended Ahmet's 2-game run" },
    { kind: "debut-win", text: "Won on debut" },
    { kind: "group-milestone", text: "Group's 50th game" },
    { kind: "close-game", text: "Won by 2 points" },
    { kind: "debut", text: "Deniz's first game" },
    { kind: "debut", text: "Mert's first game" },
  ],
  players: [
    { ...cem, finalScore: 10, isWinner: true },
    { ...ahmet, finalScore: 8, isWinner: false },
    { ...deniz, finalScore: null, isWinner: false },
    { ...mert, finalScore: 5, isWinner: false },
  ],
};

const unscored: StoriedGame = {
  id: "game-2",
  playedOn: "2025-12-28",
  number: 2,
  storylines: [{ kind: "first-win", text: "First win!" }],
  players: [
    { ...mert, finalScore: null, isWinner: true },
    { ...ahmet, finalScore: null, isWinner: false },
  ],
};

function renderPage({
  game = scored,
  origin = { from: "games" },
  canCorrect = true,
  procedures = {},
}: {
  game?: StoriedGame;
  origin?: GamePageOrigin;
  canCorrect?: boolean;
  procedures?: FakeProcedures;
} = {}) {
  return renderWithApp(
    <GamePage
      groupId="g1"
      game={game}
      origin={origin}
      canCorrect={canCorrect}
    />,
    { procedures },
  );
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 17, 12));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("GamePage", () => {
  it("shows who won and when, then every Player with their Final Score, Winner first", () => {
    renderPage();

    expect(
      screen.getByRole("heading", { level: 1, name: "Cem won" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Wednesday 16 December")).toHaveAttribute(
      "datetime",
      "2026-12-16",
    );
    expect(screen.getByText("Final Score")).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "Players" }))
        .getAllByRole("listitem")
        .map((row) => row.textContent),
    ).toEqual(["CCem10", "AAhmet8", "DDeniz–", "MMertGuest5"]);
  });

  it("shows every Storyline tag, and opens a tag's bubble from its icon", async () => {
    const { user } = renderPage();

    const tags = screen.getByRole("list", { name: "Storylines" });
    expect(within(tags).getAllByRole("button")).toHaveLength(6);
    expect(within(tags).queryByText(/^\+/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Won on debut" }));

    expect(await screen.findByRole("dialog")).toHaveTextContent("Won on debut");
  });

  it("leaves out the Final Score column when nobody has one, and adds the year for a past year", () => {
    renderPage({ game: unscored });

    expect(
      screen.getByRole("heading", { level: 1, name: "Mert won" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Sunday 28 December 2025")).toBeInTheDocument();
    expect(screen.queryByText("Final Score")).not.toBeInTheDocument();
    expect(screen.queryByText("–")).not.toBeInTheDocument();
  });

  it("goes back to where the Game was opened from", () => {
    const origins: [GamePageOrigin, string, string][] = [
      [{ from: "games" }, "Games", "/groups/g1/games"],
      [
        { from: "players", playerId: "cem", playerFrom: "leaderboard" },
        "Cem",
        "/groups/g1/players/cem?from=leaderboard",
      ],
      [
        { from: "head-to-head", pair: { first: "ahmet", second: "cem" } },
        "Head-to-Head",
        "/groups/g1/head-to-head?a=ahmet&b=cem",
      ],
    ];

    for (const [origin, label, href] of origins) {
      const { unmount } = renderPage({ origin });
      expect(screen.getByRole("button", { name: label })).toHaveAttribute(
        "href",
        href,
      );
      unmount();
    }
  });

  it("gives Admins Edit Game, keeping the way back", () => {
    renderPage({
      origin: { from: "head-to-head", pair: { first: "ahmet", second: "cem" } },
    });

    expect(screen.getByRole("button", { name: "Edit Game" })).toHaveAttribute(
      "href",
      "/groups/g1/games/game-1/edit?from=head-to-head&a=ahmet&b=cem",
    );
    expect(
      screen.getByRole("button", { name: "Delete Game" }),
    ).toBeInTheDocument();
  });

  it("shows Members who aren't Admins the Game without Edit or Delete", () => {
    renderPage({ canCorrect: false });

    expect(
      screen.queryByRole("button", { name: "Edit Game" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Delete Game" }),
    ).not.toBeInTheDocument();
  });

  it("asks before deleting, and Cancel keeps the Game", async () => {
    const remove = vi.fn();
    const { user } = renderPage({ procedures: { game: { delete: remove } } });

    await user.click(screen.getByRole("button", { name: "Delete Game" }));
    const dialog = await screen.findByRole("alertdialog", {
      name: "Delete this Game?",
    });
    expect(dialog).toHaveTextContent(
      "It comes off the history, the Leaderboard and Head-to-Head for everyone in the Group. This can't be undone.",
    );
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(
      screen.queryByRole("alertdialog", { name: "Delete this Game?" }),
    ).not.toBeInTheDocument();
    expect(remove).not.toHaveBeenCalled();
  });

  it("closes without deleting on Escape", async () => {
    const remove = vi.fn();
    const { user } = renderPage({ procedures: { game: { delete: remove } } });

    await user.click(screen.getByRole("button", { name: "Delete Game" }));
    await screen.findByRole("alertdialog");
    await user.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument(),
    );
    expect(remove).not.toHaveBeenCalled();
  });

  it("can't be cancelled once deleting has started", async () => {
    const { user } = renderPage({
      procedures: {
        game: { delete: () => new Promise<void>(() => undefined) },
      },
    });

    await user.click(screen.getByRole("button", { name: "Delete Game" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Delete Game" }),
    );

    expect(
      await within(dialog).findByRole("button", { name: "Deleting…" }),
    ).toBeDisabled();
    expect(
      within(dialog).getByRole("button", { name: "Cancel" }),
    ).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("deletes the Game and goes back to where it was opened from", async () => {
    const remove = vi.fn();
    const { user } = renderPage({
      origin: { from: "players", playerId: "cem", playerFrom: "players" },
      procedures: { game: { delete: remove } },
    });

    await user.click(screen.getByRole("button", { name: "Delete Game" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Delete Game" }),
    );

    expect(await screen.findByText("Game deleted")).toBeInTheDocument();
    expect(remove).toHaveBeenCalledWith({ groupId: "g1", gameId: "game-1" });
    expect(fakeRouter.push).toHaveBeenCalledWith(
      "/groups/g1/players/cem?from=players",
    );
  });

  it("keeps the dialog open and says so when deleting fails", async () => {
    const { user } = renderPage({
      procedures: {
        game: {
          delete: () => {
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
          },
        },
      },
    });

    await user.click(screen.getByRole("button", { name: "Delete Game" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Delete Game" }),
    );

    expect(
      await screen.findByText("Couldn't delete the Game. Try again."),
    ).toBeInTheDocument();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(fakeRouter.push).not.toHaveBeenCalled();
  });
});
