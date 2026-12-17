import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { InviteGuest } from "~/components/app/invite-guest";
import { type DisplayedPlayer } from "~/server/domain/player";
import { renderWithApp } from "@tests/support/render";

const cem: DisplayedPlayer = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Cem",
  imageUrl: null,
  role: "guest",
};
const sharing = { groupName: "Sunday Catan", invitedBy: "Ana" };

interface InviteLink {
  token: string;
  groupName: string;
  invitedBy: string;
}

describe("InviteGuest", () => {
  it("opens a drawer with the Guest's live Invite link", async () => {
    const linkFor = vi.fn(() => ({ token: "first-token", ...sharing }));
    const { user } = renderWithApp(
      <InviteGuest groupId="g1" guest={cem} games={43} />,
      { procedures: { invite: { linkFor } } },
    );

    await user.click(screen.getByRole("button", { name: "Invite Cem" }));

    expect(
      await screen.findByRole("heading", { name: "Invite Cem" }),
    ).toBeVisible();
    expect(
      screen.getByText(
        "Send this link to Cem. When they open it and sign in, Cem's 43 Games become theirs and they show up with their own name and picture.",
      ),
    ).toBeVisible();
    expect(
      await screen.findByText(/\/invite\/first-token$/),
    ).toBeInTheDocument();
    expect(linkFor).toHaveBeenCalledWith({ groupId: "g1", playerId: cem.id });
  });

  it("replaces the link with a new one", async () => {
    const renew = vi.fn(() => ({ token: "second-token", ...sharing }));
    const { user } = renderWithApp(
      <InviteGuest groupId="g1" guest={cem} games={43} />,
      {
        procedures: {
          invite: {
            linkFor: () => ({ token: "first-token", ...sharing }),
            renew,
          },
        },
      },
    );
    await user.click(screen.getByRole("button", { name: "Invite Cem" }));
    await screen.findByText(/\/invite\/first-token$/);

    await user.click(screen.getByRole("button", { name: "Make a new link" }));

    expect(
      await screen.findByText(/\/invite\/second-token$/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/first-token/)).not.toBeInTheDocument();
    expect(renew).toHaveBeenCalledWith({ groupId: "g1", playerId: cem.id });
    expect(
      await screen.findByText("New link made. The old one no longer works."),
    ).toBeVisible();
  });

  it("says so when a new link couldn't be made", async () => {
    const { user } = renderWithApp(
      <InviteGuest groupId="g1" guest={cem} games={43} />,
      {
        procedures: {
          invite: {
            linkFor: () => ({ token: "first-token", ...sharing }),
            renew: () => {
              throw new Error("offline");
            },
          },
        },
      },
    );
    await user.click(screen.getByRole("button", { name: "Invite Cem" }));
    await screen.findByText(/\/invite\/first-token$/);

    await user.click(screen.getByRole("button", { name: "Make a new link" }));

    expect(
      await screen.findByText("Couldn't make a new link. Try again."),
    ).toBeVisible();
    expect(screen.getByText(/\/invite\/first-token$/)).toBeInTheDocument();
  });

  it("keeps the link box and a disabled Copy link in place while the link loads", async () => {
    let giveLink: (value: InviteLink) => void = () => undefined;
    const { user } = renderWithApp(
      <InviteGuest groupId="g1" guest={cem} games={43} />,
      {
        procedures: {
          invite: {
            linkFor: () =>
              new Promise((resolve) => {
                giveLink = resolve;
              }),
          },
        },
      },
    );

    await user.click(screen.getByRole("button", { name: "Invite Cem" }));

    expect(
      await screen.findByRole("status", { name: "Loading the link" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeDisabled();
    giveLink({ token: "first-token", ...sharing });
    expect(
      await screen.findByText(/\/invite\/first-token$/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeEnabled();
  });
});
