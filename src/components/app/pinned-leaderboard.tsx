"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { TrophyIcon } from "lucide-react";
import { useSelectedLayoutSegment } from "next/navigation";

import { LEADERBOARD_SEGMENT } from "~/components/app/group-tabs";
import { Leaderboard } from "~/components/app/leaderboard";
import { useMediaQuery } from "~/hooks/use-media-query";
import { useTRPC } from "~/trpc/react";

const PINNED_WIDTH = "(min-width: 80rem)";

export function useRefreshPinnedLeaderboard() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  return () =>
    void queryClient.invalidateQueries({
      queryKey: trpc.stats.leaderboard.queryKey(),
    });
}

function PinnedBoard({ groupId }: { groupId: string }) {
  const trpc = useTRPC();
  const pinned = useMediaQuery(PINNED_WIDTH);
  const { data: board } = useQuery({
    ...trpc.stats.leaderboard.queryOptions({ groupId }),
    enabled: pinned,
  });
  return board ? <Leaderboard groupId={groupId} board={board} /> : null;
}

export function PinnedLeaderboard({ groupId }: { groupId: string }) {
  if (useSelectedLayoutSegment() === LEADERBOARD_SEGMENT) return null;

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
      <div className="p-4">
        <PinnedBoard groupId={groupId} />
      </div>
    </aside>
  );
}
