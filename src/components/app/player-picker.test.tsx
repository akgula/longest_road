import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PlayerPicker } from "~/components/app/player-picker";
import { type DisplayedPlayer } from "~/server/domain/player";
import { renderWithApp } from "~/test/render";

const players: DisplayedPlayer[] = ["Ada", "Ben", "Cleo", "Dev"].map(
  (name) => ({ id: name.toLowerCase(), name, imageUrl: null, role: "member" }),
);

describe("PlayerPicker", () => {
  it("ticks the Players that are picked", () => {
    renderWithApp(
      <PlayerPicker
        players={players}
        selected={["ben"]}
        onToggle={vi.fn()}
        max={6}
      />,
    );

    expect(screen.getByRole("checkbox", { name: /Ben/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Ada/ })).not.toBeChecked();
  });

  it("reports the Player tapped", async () => {
    const onToggle = vi.fn();
    const { user } = renderWithApp(
      <PlayerPicker
        players={players}
        selected={[]}
        onToggle={onToggle}
        max={6}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: /Cleo/ }));

    expect(onToggle).toHaveBeenCalledWith("cleo");
  });

  it("stops more Players being picked once it is full, but lets picked ones be unticked", () => {
    renderWithApp(
      <PlayerPicker
        players={players}
        selected={["ada", "ben"]}
        onToggle={vi.fn()}
        max={2}
      />,
    );

    expect(screen.getByRole("checkbox", { name: /Cleo/ })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /Dev/ })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /Ada/ })).toBeEnabled();
  });
});
