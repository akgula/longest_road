import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlayerList } from "~/components/app/player-list";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

describe("PlayerList", () => {
  it("opens each Player's page, coming from Players", () => {
    renderWithApp(
      <PlayerList groupId="g1" players={["Ada", "Ben"].map(member)} />,
    );

    expect(screen.getByRole("link", { name: /Ben/ })).toHaveAttribute(
      "href",
      "/groups/g1/players/ben?from=players",
    );
  });

  it("marks the Owner and Admins, and no one else", () => {
    renderWithApp(
      <PlayerList
        groupId="g1"
        players={[
          { ...member("Ahmet"), role: "owner" },
          { ...member("Deniz"), role: "admin" },
          member("Cem"),
          { id: "mert", name: "Mert", imageUrl: null, role: "guest" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: /Ahmet/ })).toHaveTextContent(
      "AhmetOwner",
    );
    expect(screen.getByRole("link", { name: /Deniz/ })).toHaveTextContent(
      "DenizAdmin",
    );
    expect(screen.getByRole("link", { name: /Cem/ })).toHaveTextContent(
      /^CCem$/,
    );
    expect(screen.getByRole("link", { name: /Mert/ })).toHaveTextContent(
      /^MMertGuest$/,
    );
  });
});
