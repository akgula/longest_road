import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CopyLink } from "~/components/app/copy-link";
import { renderWithApp } from "@tests/support/render";

const link = "https://longest-road.app/invite/abc123";
const share = { title: "Join Sunday Catan", text: "Ana invited you." };

describe("CopyLink", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "share");
  });

  it("shows the link without https:// and copies it in one tap", async () => {
    const { user } = renderWithApp(
      <CopyLink link={link} copiedMessage="Invite link copied" share={share} />,
    );

    expect(screen.getByText("longest-road.app/invite/abc123")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(await navigator.clipboard.readText()).toBe(link);
    expect(screen.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await screen.findByText("Invite link copied")).toBeVisible();
  });

  it("tells the person how to copy by hand when the clipboard refuses", async () => {
    const { user } = renderWithApp(
      <CopyLink link={link} copiedMessage="Invite link copied" />,
    );
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new DOMException("Denied", "NotAllowedError"),
    );

    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(
      await screen.findByText(
        "Couldn't copy. Press and hold the link to copy it.",
      ),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeVisible();
  });

  it("opens the phone's share sheet with the link where the browser can share", async () => {
    const shareSheet = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: shareSheet,
      configurable: true,
    });
    const { user } = renderWithApp(
      <CopyLink link={link} copiedMessage="Invite link copied" share={share} />,
    );

    await user.click(screen.getByRole("button", { name: "Share…" }));

    expect(shareSheet).toHaveBeenCalledWith({ ...share, url: link });
  });

  it("hides Share… where the browser can't share", () => {
    renderWithApp(
      <CopyLink link={link} copiedMessage="Invite link copied" share={share} />,
    );

    expect(
      screen.queryByRole("button", { name: "Share…" }),
    ).not.toBeInTheDocument();
  });

  it("holds its place with Copy and Share… disabled until the link is ready", () => {
    Object.defineProperty(navigator, "share", {
      value: vi.fn(),
      configurable: true,
    });
    renderWithApp(
      <CopyLink link={null} copiedMessage="Invite link copied" share={share} />,
    );

    expect(
      screen.getByRole("status", { name: "Loading the link" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Share…" })).toBeDisabled();
  });

  it("shows why there's no link when it couldn't be made", () => {
    renderWithApp(
      <CopyLink
        link={null}
        error="Couldn't make the link."
        copiedMessage="Invite link copied"
      />,
    );

    expect(screen.getByText("Couldn't make the link.")).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeDisabled();
  });
});
