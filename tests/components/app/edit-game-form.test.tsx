import { screen } from "@testing-library/react";
import { TRPCError } from "@trpc/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EditGameForm } from "~/components/app/edit-game-form";
import { type RecordedGame } from "~/server/domain/game";
import { fakeRouter } from "@tests/support/fakes";
import { member } from "@tests/support/players";
import { renderWithApp, type FakeProcedures } from "@tests/support/render";

const ada = member("Ada");
const ben = member("Ben");
const cleo = member("Cleo");
const dev = member("Dev");

const game: RecordedGame = {
  id: "game-1",
  playedOn: "2026-02-28",
  players: [
    { ...cleo, finalScore: 10, isWinner: true },
    { ...ada, finalScore: null, isWinner: false },
  ],
};

const gameHref = "/groups/group-1/games/game-1?from=games";

function renderForm(procedures: FakeProcedures = {}) {
  return renderWithApp(
    <EditGameForm
      groupId="group-1"
      game={game}
      players={[ada, ben, cleo, dev]}
      canAddGuests
      gameHref={gameHref}
    />,
    { procedures },
  );
}

function saveButton() {
  return screen.getByRole("button", {
    name: /Save changes|Nothing changed yet|Pick at least|Tap the Winner|top Final Score/,
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 2, 1, 12));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("EditGameForm", () => {
  it("starts filled in with the Game, and has nothing to save yet", () => {
    renderForm();

    expect(
      screen.getByRole("heading", { level: 1, name: "Edit Game" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Game" })).toHaveAttribute(
      "href",
      gameHref,
    );
    expect(screen.getByText("Yesterday")).toHaveAttribute(
      "datetime",
      "2026-02-28",
    );
    expect(
      screen
        .getAllByRole("checkbox", { checked: true })
        .map((box) => box.textContent),
    ).toEqual(["AAda", "CCleo"]);
    expect(screen.getByRole("radio", { name: "Cleo won" })).toBeChecked();
    expect(screen.getByLabelText("Cleo's Final Score")).toHaveValue("10");
    expect(screen.getByLabelText("Ada's Final Score")).toHaveValue("");
    expect(saveButton()).toHaveTextContent("Nothing changed yet.");
    expect(saveButton()).toBeDisabled();
  });

  it("has nothing to save again once a change is undone", async () => {
    const { user } = renderForm();

    await user.type(screen.getByLabelText("Ada's Final Score"), "7");
    expect(saveButton()).toHaveTextContent("Save changes");
    expect(saveButton()).toBeEnabled();

    await user.clear(screen.getByLabelText("Ada's Final Score"));
    expect(saveButton()).toHaveTextContent("Nothing changed yet.");
  });

  it("follows the same rules as recording", async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole("checkbox", { name: /Cleo/ }));

    expect(saveButton()).toHaveTextContent("Pick at least 2 Players.");
    expect(saveButton()).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: /Cleo/ }));
    await user.click(screen.getByRole("radio", { name: "Cleo won" }));
    await user.type(screen.getByLabelText("Ada's Final Score"), "12");
    expect(saveButton()).toHaveTextContent(
      "The Winner needs the top Final Score.",
    );
    expect(saveButton()).toBeDisabled();
  });

  it("saves the changes and goes back to the Game", async () => {
    const update = vi.fn();
    const { user } = renderForm({ game: { update } });

    await user.click(screen.getByRole("checkbox", { name: /Ben/ }));
    await user.click(screen.getByRole("radio", { name: "Ben won" }));
    await user.type(screen.getByLabelText("Ben's Final Score"), "11");
    await user.click(saveButton());

    expect(await screen.findByText("Game updated")).toBeInTheDocument();
    expect(update).toHaveBeenCalledWith({
      groupId: "group-1",
      gameId: "game-1",
      playedOn: "2026-02-28",
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      winnerPlayerId: "ben",
      players: [
        { playerId: "cleo", finalScore: 10 },
        { playerId: "ada", finalScore: null },
        { playerId: "ben", finalScore: 11 },
      ],
    });
    expect(fakeRouter.push).toHaveBeenCalledWith(gameHref);
  });

  it("says when the changes couldn't be saved and keeps them", async () => {
    const { user } = renderForm({
      game: {
        update: () => {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        },
      },
    });

    await user.click(screen.getByRole("radio", { name: "Ada won" }));
    await user.click(saveButton());

    expect(
      await screen.findByText("Couldn't save the Game. Try again."),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Ada won" })).toBeChecked();
    expect(fakeRouter.push).not.toHaveBeenCalled();
  });
});
