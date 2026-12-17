import { screen, within } from "@testing-library/react";
import { TRPCError } from "@trpc/server";
import { describe, expect, it, vi } from "vitest";

import { PlayerPage } from "~/components/app/player-page";
import { type RecordedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { type PlayerSummary } from "~/server/domain/stats";
import { fakeRouter } from "@tests/support/fakes";
import { member } from "@tests/support/players";
import { renderWithApp, type FakeProcedures } from "@tests/support/render";

const deniz = member("Deniz");
const zeynep: DisplayedPlayer = {
  id: "zeynep",
  name: "Zeynep Kaya",
  imageUrl: null,
  role: "guest",
};

function victory(
  id: string,
  playedOn: string,
  others: DisplayedPlayer[],
): RecordedGame {
  return {
    id,
    playedOn,
    players: [
      { ...deniz, finalScore: null, isWinner: true },
      ...others.map((player) => ({
        ...player,
        finalScore: null,
        isWinner: false,
      })),
    ],
  };
}

const denizSummary: PlayerSummary = {
  player: deniz,
  wins: 7,
  games: 16,
  winRate: 7 / 16,
  victories: [
    victory("g2", "2025-10-05", [member("Mert")]),
    victory("g1", "2025-09-28", [zeynep, member("Cem")]),
  ],
};

describe("PlayerPage", () => {
  it("shows the Player's name, wins, Games and Win Rate", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Deniz" }),
    ).toBeInTheDocument();
    expect(screen.getByText("7").nextSibling).toHaveTextContent("Wins");
    expect(screen.getByText("16").nextSibling).toHaveTextContent("Games");
    expect(screen.getByText("44%").nextSibling).toHaveTextContent("Win Rate");
    expect(screen.queryByText("Guest")).not.toBeInTheDocument();
  });

  it("shows each Victory newest first with its date and who else played", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );

    const medals = screen.getAllByRole("listitem");
    expect(medals).toHaveLength(2);
    expect(medals[0]).toHaveTextContent("Sun 5 Oct 2025");
    expect(
      screen.getByLabelText("Also played: Zeynep Kaya, Cem"),
    ).toBeInTheDocument();
  });

  it("opens a Victory's Game, remembering the way back to this Player", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="leaderboard"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );

    expect(
      screen.getByRole("link", { name: /Sun 5 Oct 2025/ }),
    ).toHaveAttribute(
      "href",
      "/groups/g1/games/g2?from=players&player=deniz&via=leaderboard",
    );
  });

  it("goes back to where the Player was opened from", () => {
    const { unmount } = renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="leaderboard"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );
    expect(screen.getByRole("button", { name: "Leaderboard" })).toHaveAttribute(
      "href",
      "/groups/g1/leaderboard",
    );
    unmount();

    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );
    expect(screen.getByRole("button", { name: "Players" })).toHaveAttribute(
      "href",
      "/groups/g1/players",
    );
  });

  it("marks a Guest, and shows a dash for the Win Rate and an empty Victories box before any Game", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={{
          player: zeynep,
          wins: 0,
          games: 0,
          winRate: null,
          victories: [],
        }}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );

    expect(screen.getByText("Guest")).toBeInTheDocument();
    expect(screen.getByText("–").nextSibling).toHaveTextContent("Win Rate");
    expect(screen.getByText("No victories yet")).toBeInTheDocument();
    expect(
      screen.getByText("Zeynep Kaya's first win will show up here."),
    ).toBeInTheDocument();
  });

  it("opens the Head-to-Head between you and this Player", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Head-to-Head with you" }),
    ).toHaveAttribute("href", "/groups/g1/head-to-head?a=ana&b=deniz");
  });

  it("has no Head-to-Head with you on your own page", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={denizSummary}
        from="players"
        viewerPlayerId="deniz"
        canInvite={false}
        canChangeRole={false}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Head-to-Head with you" }),
    ).not.toBeInTheDocument();
  });

  it("offers Invite under Head-to-Head with you when the viewer may invite this Guest", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={{ ...denizSummary, player: zeynep }}
        from="players"
        viewerPlayerId="ana"
        canInvite
        canChangeRole={false}
      />,
    );

    const buttons = screen
      .getAllByRole("button")
      .map((button) => button.textContent);
    expect(buttons.indexOf("Invite Zeynep Kaya")).toBe(
      buttons.indexOf("Head-to-Head with you") + 1,
    );
  });

  it("has no Invite when the viewer may not invite", () => {
    renderWithApp(
      <PlayerPage
        groupId="g1"
        summary={{ ...denizSummary, player: zeynep }}
        from="players"
        viewerPlayerId="ana"
        canInvite={false}
        canChangeRole={false}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Invite Zeynep Kaya" }),
    ).not.toBeInTheDocument();
  });

  describe("roles", () => {
    const cem: DisplayedPlayer = { ...member("Cem Kaya"), id: "cem" };
    const deniz: DisplayedPlayer = {
      ...member("Deniz Yılmaz"),
      id: "deniz",
      role: "admin",
    };

    function renderRolePage({
      player,
      canChangeRole = true,
      procedures = {},
    }: {
      player: DisplayedPlayer;
      canChangeRole?: boolean;
      procedures?: FakeProcedures;
    }) {
      return renderWithApp(
        <PlayerPage
          groupId="g1"
          summary={{ ...denizSummary, player }}
          from="players"
          viewerPlayerId="ahmet"
          canInvite={false}
          canChangeRole={canChangeRole}
        />,
        { procedures },
      );
    }

    it("shows the Player's role under their name, to everyone", () => {
      renderRolePage({ player: deniz, canChangeRole: false });

      expect(screen.getByText("Admin")).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /Admin/ }),
      ).not.toBeInTheDocument();
    });

    it("lets the Owner make a Member an Admin, after asking", async () => {
      const changeRole = vi.fn();
      const { user } = renderRolePage({
        player: cem,
        procedures: { player: { changeRole } },
      });

      const buttons = screen
        .getAllByRole("button")
        .map((button) => button.textContent);
      expect(buttons.indexOf("Make Admin")).toBe(
        buttons.indexOf("Head-to-Head with you") + 1,
      );
      await user.click(screen.getByRole("button", { name: "Make Admin" }));
      const dialog = await screen.findByRole("alertdialog", {
        name: "Make Cem an Admin?",
      });
      expect(dialog).toHaveTextContent(
        "Cem will be able to add Guests, send Invites, edit and delete Games, and share the Leaderboard.",
      );
      expect(dialog).toHaveTextContent("Cem Kaya");
      await user.click(
        within(dialog).getByRole("button", { name: "Make Admin" }),
      );

      expect(
        await screen.findByText("Cem is now an Admin"),
      ).toBeInTheDocument();
      expect(changeRole).toHaveBeenCalledWith({
        groupId: "g1",
        playerId: "cem",
        role: "admin",
      });
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
      expect(fakeRouter.refresh).toHaveBeenCalled();
    });

    it("lets the Owner remove an Admin, after asking", async () => {
      const changeRole = vi.fn();
      const { user } = renderRolePage({
        player: deniz,
        procedures: { player: { changeRole } },
      });

      await user.click(screen.getByRole("button", { name: "Remove Admin" }));
      const dialog = await screen.findByRole("alertdialog", {
        name: "Remove Deniz as Admin?",
      });
      expect(dialog).toHaveTextContent(
        "Deniz will still record Games, but won't be able to add Guests, send Invites, edit and delete Games, and share the Leaderboard.",
      );
      await user.click(
        within(dialog).getByRole("button", { name: "Remove Admin" }),
      );

      expect(
        await screen.findByText("Deniz is no longer an Admin"),
      ).toBeInTheDocument();
      expect(changeRole).toHaveBeenCalledWith({
        groupId: "g1",
        playerId: "deniz",
        role: "member",
      });
    });

    it("keeps the role when Cancel is tapped", async () => {
      const changeRole = vi.fn();
      const { user } = renderRolePage({
        player: cem,
        procedures: { player: { changeRole } },
      });

      await user.click(screen.getByRole("button", { name: "Make Admin" }));
      const dialog = await screen.findByRole("alertdialog");
      await user.click(within(dialog).getByRole("button", { name: "Cancel" }));

      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
      expect(changeRole).not.toHaveBeenCalled();
    });

    it("can't be cancelled while saving", async () => {
      const { user } = renderRolePage({
        player: cem,
        procedures: {
          player: { changeRole: () => new Promise<void>(() => undefined) },
        },
      });

      await user.click(screen.getByRole("button", { name: "Make Admin" }));
      const dialog = await screen.findByRole("alertdialog");
      await user.click(
        within(dialog).getByRole("button", { name: "Make Admin" }),
      );

      expect(
        await within(dialog).findByRole("button", { name: "Saving…" }),
      ).toBeDisabled();
      expect(
        within(dialog).getByRole("button", { name: "Cancel" }),
      ).toBeDisabled();
    });

    it("closes the dialog and says so when the change fails", async () => {
      const { user } = renderRolePage({
        player: cem,
        procedures: {
          player: {
            changeRole: () => {
              throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
            },
          },
        },
      });

      await user.click(screen.getByRole("button", { name: "Make Admin" }));
      const dialog = await screen.findByRole("alertdialog");
      await user.click(
        within(dialog).getByRole("button", { name: "Make Admin" }),
      );

      expect(
        await screen.findByText("Couldn't change the role. Try again."),
      ).toBeInTheDocument();
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
      expect(fakeRouter.refresh).not.toHaveBeenCalled();
    });
  });
});
