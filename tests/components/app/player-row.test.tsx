import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlayerRow } from "~/components/app/player-row";
import { renderWithApp } from "@tests/support/render";

describe("PlayerRow", () => {
  it("shows the Guest badge on a Guest", () => {
    renderWithApp(
      <PlayerRow
        player={{ id: "ada", name: "Ada", imageUrl: null, role: "guest" }}
      />,
    );

    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByText("Guest")).toBeInTheDocument();
  });

  it("shows no badge on a Member", () => {
    renderWithApp(
      <PlayerRow
        player={{ id: "ben", name: "Ben", imageUrl: null, role: "member" }}
      />,
    );

    expect(screen.getByText("Ben")).toBeInTheDocument();
    expect(screen.queryByText("Guest")).not.toBeInTheDocument();
  });
});
