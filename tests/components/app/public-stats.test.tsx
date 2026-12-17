import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PublicStats } from "~/components/app/public-stats";
import { type PublicLeaderboard } from "~/server/domain/public-stats";
import { member } from "@tests/support/players";
import { renderWithApp } from "@tests/support/render";

const slug = "k3Xq9vB2mTzR7wLpQ1aZ9w";

const sundayCatan: PublicLeaderboard = {
  state: "public",
  groupName: "Sunday Catan",
  games: 48,
  entries: [
    {
      rank: 1,
      player: member("Cem Kaya"),
      wins: 14,
      games: 31,
      winRate: 14 / 31,
    },
    { rank: 2, player: member("Deniz"), wins: 11, games: 29, winRate: 11 / 29 },
  ],
};

const noGames: PublicLeaderboard = {
  state: "public",
  groupName: "Sunday Catan",
  games: 0,
  entries: [],
};

describe("Public Stats Page", () => {
  it("shows the Group's Leaderboard with nothing to tap", () => {
    renderWithApp(
      <PublicStats view={sundayCatan} slug={slug} signedIn={false} />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Sunday Catan" }),
    ).toBeVisible();
    expect(screen.getByText("Leaderboard · 48 Games played")).toBeVisible();
    expect(
      screen.getByRole("group", {
        name: "1. Cem Kaya: 14 wins, 31 Games, 45% Win Rate",
      }),
    ).toBeVisible();
    expect(
      screen.queryByRole("link", { name: /Cem Kaya/ }),
    ).not.toBeInTheDocument();
  });

  it("asks someone signed out to sign in, and brings them back to the link", () => {
    renderWithApp(
      <PublicStats view={sundayCatan} slug={slug} signedIn={false} />,
    );

    expect(
      screen.getByText(
        "Play in Sunday Catan? Sign in to see your Games and Head-to-Head.",
      ),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Sign in" })).toHaveAttribute(
      "href",
      `/sign-in?redirect_url=%2Fstats%2F${slug}`,
    );
  });

  it("tells someone signed in that this is another Group's public Leaderboard", () => {
    renderWithApp(<PublicStats view={sundayCatan} slug={slug} signedIn />);

    expect(
      screen.getByText("Public Leaderboard · 48 Games played"),
    ).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Sign in" }),
    ).not.toBeInTheDocument();
  });

  it("counts a single Game in the singular", () => {
    renderWithApp(
      <PublicStats view={{ ...sundayCatan, games: 1 }} slug={slug} signedIn />,
    );

    expect(
      screen.getByText("Public Leaderboard · 1 Game played"),
    ).toBeVisible();
  });

  it("says no Games have been recorded yet, with nothing to do about it", () => {
    renderWithApp(<PublicStats view={noGames} slug={slug} signedIn={false} />);

    expect(screen.getByText("Leaderboard")).toBeVisible();
    expect(screen.getByText("No Games yet")).toBeVisible();
    expect(
      screen.getByText(
        "Once Sunday Catan records a Game, everyone who played is ranked here by wins.",
      ),
    ).toBeVisible();
    expect(screen.getAllByRole("button")).toEqual([
      screen.getByRole("button", { name: "Sign in" }),
    ]);
  });
});
