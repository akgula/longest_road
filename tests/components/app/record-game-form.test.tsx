import { screen, within } from "@testing-library/react";
import { TRPCError } from "@trpc/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RecordGameForm } from "~/components/app/record-game-form";
import { fakeRouter } from "@tests/support/fakes";
import { member } from "@tests/support/players";
import { renderWithApp, type FakeProcedures } from "@tests/support/render";

const players = ["Ada", "Ben", "Cleo", "Dev", "Eli", "Fay", "Gus"].map(member);

function renderForm(procedures: FakeProcedures = {}) {
  return renderWithApp(
    <RecordGameForm groupId="group-1" players={players} canAddGuests />,
    { procedures },
  );
}

function saveButton() {
  return screen.getByRole("button", {
    name: /Save Game|Pick at least|Tap the Winner|Final Scores go up|top Final Score/,
  });
}

function playerCheckbox(name: string) {
  return screen.getByRole("checkbox", { name: new RegExp(name) });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 2, 1, 12));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("RecordGameForm", () => {
  it("says on Save what is still missing", async () => {
    const { user } = renderForm();

    expect(saveButton()).toHaveTextContent("Pick at least 2 Players.");
    expect(saveButton()).toBeDisabled();

    await user.click(playerCheckbox("Ada"));
    expect(saveButton()).toHaveTextContent("Pick at least 2 Players.");

    await user.click(playerCheckbox("Ben"));
    expect(saveButton()).toHaveTextContent("Tap the Winner's trophy.");
    expect(saveButton()).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: "Ben won" }));
    expect(saveButton()).toHaveTextContent("Save Game");
    expect(saveButton()).toBeEnabled();

    await user.type(screen.getByLabelText("Ada's Final Score"), "16");
    expect(saveButton()).toHaveTextContent("Final Scores go up to 15.");
    expect(saveButton()).toBeDisabled();
  });

  it("won't save a Winner who someone else outscored", async () => {
    const { user } = renderForm();

    await user.click(playerCheckbox("Ada"));
    await user.click(playerCheckbox("Ben"));
    await user.click(playerCheckbox("Cleo"));
    await user.click(screen.getByRole("radio", { name: "Ada won" }));
    await user.type(screen.getByLabelText("Ada's Final Score"), "8");
    await user.type(screen.getByLabelText("Ben's Final Score"), "10");

    expect(saveButton()).toHaveTextContent(
      "The Winner needs the top Final Score.",
    );
    expect(saveButton()).toBeDisabled();

    await user.clear(screen.getByLabelText("Ben's Final Score"));
    await user.type(screen.getByLabelText("Ben's Final Score"), "8");
    expect(saveButton()).toHaveTextContent(
      "The Winner needs the top Final Score.",
    );

    await user.clear(screen.getByLabelText("Ben's Final Score"));
    await user.type(screen.getByLabelText("Ben's Final Score"), "7");
    expect(saveButton()).toHaveTextContent("Save Game");

    await user.clear(screen.getByLabelText("Ada's Final Score"));
    await user.clear(screen.getByLabelText("Ben's Final Score"));
    await user.type(screen.getByLabelText("Ben's Final Score"), "10");
    expect(saveButton()).toHaveTextContent("Save Game");
  });

  it("clears the Winner when they are unticked", async () => {
    const { user } = renderForm();

    await user.click(playerCheckbox("Ada"));
    await user.click(playerCheckbox("Ben"));
    await user.click(playerCheckbox("Cleo"));
    await user.click(screen.getByRole("radio", { name: "Cleo won" }));
    await user.click(playerCheckbox("Cleo"));

    expect(saveButton()).toHaveTextContent("Tap the Winner's trophy.");
    expect(
      screen.queryByRole("radio", { checked: true }),
    ).not.toBeInTheDocument();
  });

  it("stops at 6 Players", async () => {
    const { user } = renderForm();

    for (const name of ["Ada", "Ben", "Cleo", "Dev", "Eli", "Fay"]) {
      await user.click(playerCheckbox(name));
    }

    expect(screen.getByText("6 of 2–6")).toBeInTheDocument();
    expect(playerCheckbox("Gus")).toBeDisabled();
  });

  it("saves the Game and goes back to the Games", async () => {
    const record = vi.fn(() => ({ id: "game-1" }));
    const { user } = renderForm({ game: { record } });

    await user.click(playerCheckbox("Ada"));
    await user.click(playerCheckbox("Ben"));
    await user.click(screen.getByRole("radio", { name: "Ada won" }));
    await user.type(screen.getByLabelText("Ada's Final Score"), "10");
    await user.click(saveButton());

    expect(await screen.findByText("Game recorded")).toBeInTheDocument();
    expect(record).toHaveBeenCalledWith({
      groupId: "group-1",
      playedOn: "2026-03-01",
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      winnerPlayerId: "ada",
      players: [
        { playerId: "ada", finalScore: 10 },
        { playerId: "ben", finalScore: null },
      ],
    });
    expect(fakeRouter.push).toHaveBeenCalledWith("/groups/group-1/games");
  });

  it("says when the Game couldn't be saved and stays on the form", async () => {
    const { user } = renderForm({
      game: {
        record: () => {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        },
      },
    });

    await user.click(playerCheckbox("Ada"));
    await user.click(playerCheckbox("Ben"));
    await user.click(screen.getByRole("radio", { name: "Ada won" }));
    await user.click(saveButton());

    expect(
      await screen.findByText("Couldn't save the Game. Try again."),
    ).toBeInTheDocument();
    expect(fakeRouter.push).not.toHaveBeenCalled();
  });

  it("ticks a new Guest and doesn't save the Game", async () => {
    const record = vi.fn(() => ({ id: "game-1" }));
    const { user } = renderForm({
      game: { record },
      player: {
        createGuest: ({ name }) => ({
          id: "guest-1",
          name,
          imageUrl: null,
          role: "guest",
        }),
      },
    });

    await user.click(playerCheckbox("Ada"));
    await user.click(playerCheckbox("Ben"));
    await user.click(screen.getByRole("radio", { name: "Ada won" }));
    await user.click(screen.getByRole("button", { name: "Add Guest" }));
    const drawer = await screen.findByRole("dialog");
    await user.type(within(drawer).getByLabelText("Name"), "Zoe");
    await user.keyboard("{Enter}");

    expect(await screen.findByText("Zoe added")).toBeInTheDocument();
    const guest = playerCheckbox("Zoe");
    expect(guest).toBeChecked();
    expect(within(guest).getByText("Guest")).toBeInTheDocument();
    expect(screen.getByText("3 of 2–6")).toBeInTheDocument();
    expect(fakeRouter.refresh).toHaveBeenCalled();
    expect(record).not.toHaveBeenCalled();
    expect(fakeRouter.push).not.toHaveBeenCalled();
  });
});
