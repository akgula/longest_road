import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { InviteCard } from "~/components/app/invite-card";
import { type InviteOutcome, type OpenInvite } from "~/server/domain/invite";
import { fakeClerk, fakeRouter } from "@tests/support/fakes";
import { renderWithApp } from "@tests/support/render";

const open: OpenInvite = {
  state: "open",
  groupName: "Sunday Catan",
  invitedBy: "Ahmet",
  guest: { id: "cem", name: "Cem", imageUrl: null, role: "guest" },
  wins: 9,
  games: 43,
  viewerName: null,
};
const signedIn: OpenInvite = { ...open, viewerName: "Cem Kaya" };
const joined: InviteOutcome = {
  state: "joined",
  groupId: "group-1",
  groupName: "Sunday Catan",
  guestName: "Cem",
  games: 43,
};

describe("InviteCard", () => {
  it("shows a signed-out person who invited them, where to, and as whom, with a way to sign in and come back", () => {
    renderWithApp(<InviteCard token="tok" view={open} autoAccept={false} />);

    expect(screen.getByText("Ahmet invited you to join")).toBeVisible();
    expect(screen.getByText("Sunday Catan")).toBeVisible();
    expect(screen.getByText("Play as Cem")).toBeVisible();
    expect(screen.getByText("Guest")).toBeVisible();
    expect(screen.getByText("9 wins in 43 Games")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Sign in to accept" }),
    ).toHaveAttribute(
      "href",
      "/sign-in?redirect_url=%2Finvite%2Ftok%3Faccept%3D1",
    );
    expect(
      screen.getByText("New here? You can create an account there."),
    ).toBeVisible();
  });

  it("says just You're invited when the Admin who made it has left", () => {
    renderWithApp(
      <InviteCard
        token="tok"
        view={{ ...open, invitedBy: null, wins: 1, games: 1 }}
        autoAccept={false}
      />,
    );

    expect(screen.getByText("You're invited to join")).toBeVisible();
    expect(screen.getByText("1 win in 1 Game")).toBeVisible();
  });

  it("accepts on a tap and lands on the Group's Games tab with a welcome", async () => {
    const accept = vi.fn(() => joined);
    const { user } = renderWithApp(
      <InviteCard token="tok" view={signedIn} autoAccept={false} />,
      { procedures: { invite: { accept } } },
    );
    expect(screen.getByText(/Signed in as Cem Kaya/)).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Accept invite" }));

    expect(accept).toHaveBeenCalledWith({ token: "tok" });
    expect(await screen.findByText("Welcome to Sunday Catan")).toBeVisible();
    expect(screen.getByText("Cem's 43 Games are now yours.")).toBeVisible();
    expect(fakeRouter.replace).toHaveBeenCalledWith("/groups/group-1/games");
  });

  it("accepts by itself on coming back from sign-in, showing Accepting… from the start", async () => {
    const accept = vi.fn(
      () =>
        new Promise<InviteOutcome>((resolve) =>
          setTimeout(() => resolve(joined), 20),
        ),
    );
    renderWithApp(<InviteCard token="tok" view={signedIn} autoAccept />, {
      procedures: { invite: { accept } },
    });

    expect(screen.getByRole("button", { name: "Accepting…" })).toBeDisabled();
    await vi.waitFor(() =>
      expect(fakeRouter.replace).toHaveBeenCalledWith("/groups/group-1/games"),
    );
    expect(accept).toHaveBeenCalledTimes(1);
  });

  it("signs out and stays on the Invite when it's not you", async () => {
    const { user } = renderWithApp(
      <InviteCard token="tok" view={signedIn} autoAccept={false} />,
    );

    await user.click(screen.getByRole("button", { name: "Not you?" }));

    expect(fakeClerk.clerk.signOut).toHaveBeenCalledWith({
      redirectUrl: "/invite/tok",
    });
  });

  it("says an Invite is no longer valid and whom to ask", () => {
    const { unmount } = renderWithApp(
      <InviteCard
        token="tok"
        view={{ state: "invalid", groupName: "Sunday Catan" }}
        autoAccept={false}
      />,
    );
    expect(screen.getByText("This invite is no longer valid")).toBeVisible();
    expect(
      screen.getByText(
        "It has already been used. Ask an Admin of Sunday Catan for a new link.",
      ),
    ).toBeVisible();
    unmount();

    renderWithApp(
      <InviteCard
        token="tok"
        view={{ state: "invalid", groupName: null }}
        autoAccept={false}
      />,
    );
    expect(screen.getByText("Ask an Admin for a new link.")).toBeVisible();
  });

  it("tells a Member they're already in the Group when accepting turns out refused", async () => {
    const { user } = renderWithApp(
      <InviteCard token="tok" view={signedIn} autoAccept={false} />,
      {
        procedures: {
          invite: {
            accept: () => ({
              state: "alreadyMember",
              groupId: "group-1",
              groupName: "Sunday Catan",
              guestName: "Deniz",
              memberName: "Cem Kaya",
            }),
          },
        },
      },
    );

    await user.click(screen.getByRole("button", { name: "Accept invite" }));

    expect(
      await screen.findByText("You're already in Sunday Catan"),
    ).toBeVisible();
    expect(
      screen.getByText(
        "This invite is for Deniz, but you already play in Sunday Catan as Cem Kaya. Ask an Admin if it was meant for someone else.",
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Open Sunday Catan" }),
    ).toHaveAttribute("href", "/groups/group-1/games");
    expect(fakeRouter.replace).not.toHaveBeenCalled();
  });
});
