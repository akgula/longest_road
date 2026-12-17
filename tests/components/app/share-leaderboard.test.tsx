import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ShareLeaderboard } from "~/components/app/share-leaderboard";
import { renderWithApp } from "@tests/support/render";

const slug = "k3Xq9vB2mTzR7wLpQ1aZ9w";

describe("ShareLeaderboard", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "share");
  });

  it("opens a drawer with the Group's Public Stats Page link", async () => {
    const publicLink = vi.fn(() => ({ slug }));
    const { user } = renderWithApp(
      <ShareLeaderboard groupId="g1" groupName="Sunday Catan" />,
      { procedures: { group: { publicLink } } },
    );

    await user.click(
      screen.getByRole("button", { name: "Share the Leaderboard" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Share the Leaderboard" }),
    ).toBeVisible();
    expect(
      screen.getByText(
        "Anyone with this link can see Sunday Catan's Leaderboard without signing in. They won't see Games or Head-to-Head.",
      ),
    ).toBeVisible();
    expect(
      await screen.findByText(`localhost:3000/stats/${slug}`),
    ).toBeVisible();
    expect(publicLink).toHaveBeenCalledWith({ groupId: "g1" });
  });

  it("copies the link in one tap", async () => {
    const { user } = renderWithApp(
      <ShareLeaderboard groupId="g1" groupName="Sunday Catan" />,
      { procedures: { group: { publicLink: () => ({ slug }) } } },
    );
    await user.click(
      screen.getByRole("button", { name: "Share the Leaderboard" }),
    );
    await screen.findByText(`localhost:3000/stats/${slug}`);

    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(await navigator.clipboard.readText()).toBe(
      `http://localhost:3000/stats/${slug}`,
    );
    expect(await screen.findByText("Leaderboard link copied")).toBeVisible();
  });

  it("shares the link with the Group's name through the phone's share sheet", async () => {
    const shareSheet = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: shareSheet,
      configurable: true,
    });
    const { user } = renderWithApp(
      <ShareLeaderboard groupId="g1" groupName="Sunday Catan" />,
      { procedures: { group: { publicLink: () => ({ slug }) } } },
    );
    await user.click(
      screen.getByRole("button", { name: "Share the Leaderboard" }),
    );
    await screen.findByText(`localhost:3000/stats/${slug}`);

    await user.click(screen.getByRole("button", { name: "Share…" }));

    expect(shareSheet).toHaveBeenCalledWith({
      title: "Sunday Catan Leaderboard",
      text: "See who's winning at Sunday Catan.",
      url: `http://localhost:3000/stats/${slug}`,
    });
  });

  it("offers no way to make a new link", async () => {
    const { user } = renderWithApp(
      <ShareLeaderboard groupId="g1" groupName="Sunday Catan" />,
      { procedures: { group: { publicLink: () => ({ slug }) } } },
    );
    await user.click(
      screen.getByRole("button", { name: "Share the Leaderboard" }),
    );
    await screen.findByText(`localhost:3000/stats/${slug}`);

    expect(
      screen.queryByRole("button", { name: /new link/i }),
    ).not.toBeInTheDocument();
  });
});
