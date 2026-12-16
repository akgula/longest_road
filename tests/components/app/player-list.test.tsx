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
});
