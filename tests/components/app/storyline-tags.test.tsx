import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { StorylineTags } from "~/components/app/storyline-tags";
import { type Storyline } from "~/lib/storylines";

describe("StorylineTags", () => {
  it("shows two Storylines that read the same, as when two Players share a name", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const twin: Storyline = { kind: "debut", text: "Elif's first game" };

    render(<StorylineTags storylines={[twin, twin]} size="sm" />);

    const tags = within(screen.getByRole("list", { name: "Storylines" }));
    expect(tags.getAllByRole("button", { name: twin.text })).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
