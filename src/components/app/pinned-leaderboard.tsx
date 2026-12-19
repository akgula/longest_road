"use client";

import { TrophyIcon } from "lucide-react";
import { useSelectedLayoutSegment } from "next/navigation";

export function PinnedLeaderboard({ children }: { children: React.ReactNode }) {
  if (useSelectedLayoutSegment() === "leaderboard") return null;

  return (
    <aside
      aria-labelledby="pinned-leaderboard"
      className="hidden w-[400px] shrink-0 flex-col border-l xl:flex xl:overflow-y-auto"
    >
      <h2
        id="pinned-leaderboard"
        className="flex h-12 shrink-0 items-center gap-2 border-b px-4 text-base font-semibold"
      >
        <TrophyIcon className="size-4" />
        Leaderboard
      </h2>
      <div className="p-4">{children}</div>
    </aside>
  );
}
