import { screen } from "@testing-library/react";
import { TRPCError } from "@trpc/server";
import { describe, expect, it, vi } from "vitest";

import { AddGuestDrawer } from "~/components/app/add-guest-drawer";
import { renderWithApp, type FakeProcedures } from "@tests/support/render";

function renderDrawer(procedures: FakeProcedures = {}) {
  const onAdded = vi.fn();
  const onOpenChange = vi.fn();
  const view = renderWithApp(
    <AddGuestDrawer
      groupId="group-1"
      open
      onOpenChange={onOpenChange}
      onAdded={onAdded}
    />,
    { procedures },
  );
  return { ...view, onAdded, onOpenChange };
}

describe("AddGuestDrawer", () => {
  it("adds the Guest with a trimmed name, closes and says so", async () => {
    const createGuest = vi.fn(({ name }: { name: string }) => ({
      id: "guest-1",
      name,
      imageUrl: null,
      role: "guest" as const,
    }));
    const { user, onAdded, onOpenChange } = renderDrawer({
      player: { createGuest },
    });

    await user.type(screen.getByLabelText("Name"), "  Ada  ");
    await user.click(screen.getByRole("button", { name: "Add Guest" }));

    expect(await screen.findByText("Ada added")).toBeInTheDocument();
    expect(createGuest).toHaveBeenCalledWith({
      groupId: "group-1",
      name: "Ada",
    });
    expect(onAdded).toHaveBeenCalledWith({
      id: "guest-1",
      name: "Ada",
      imageUrl: null,
      role: "guest",
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("asks for a name instead of adding a nameless Guest", async () => {
    const createGuest = vi.fn();
    const { user, onAdded } = renderDrawer({ player: { createGuest } });

    await user.type(screen.getByLabelText("Name"), "   ");
    await user.click(screen.getByRole("button", { name: "Add Guest" }));

    expect(screen.getByText("Give the Guest a name.")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(createGuest).not.toHaveBeenCalled();
    expect(onAdded).not.toHaveBeenCalled();
  });

  it("says when the Guest couldn't be added, until the name is edited", async () => {
    const { user, onAdded, onOpenChange } = renderDrawer({
      player: {
        createGuest: () => {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        },
      },
    });

    await user.type(screen.getByLabelText("Name"), "Ada");
    await user.click(screen.getByRole("button", { name: "Add Guest" }));

    expect(
      await screen.findByText("Couldn't add the Guest. Try again."),
    ).toBeInTheDocument();
    expect(onAdded).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);

    await user.type(screen.getByLabelText("Name"), "!");

    expect(
      screen.queryByText("Couldn't add the Guest. Try again."),
    ).not.toBeInTheDocument();
  });
});
