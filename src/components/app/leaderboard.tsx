import { PlusIcon, TrophyIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "~/components/app/empty-state";
import { groupPath, RECORD_GAME_SEGMENT } from "~/components/app/group-tabs";
import { LeaderboardBoard } from "~/components/app/leaderboard-board";
import { ShareLeaderboard } from "~/components/app/share-leaderboard";
import { Button } from "~/components/ui/button";
import { type LeaderboardEntry } from "~/server/domain/stats";

export function Leaderboard({
  groupId,
  groupName,
  entries,
  viewerPlayerId,
  canShare,
}: {
  groupId: string;
  groupName: string;
  entries: LeaderboardEntry[];
  viewerPlayerId: string;
  canShare: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      {entries.length === 0 ? (
        <EmptyState
          icon={TrophyIcon}
          title="No Games yet"
          action={
            <Button
              nativeButton={false}
              className="mt-2 h-11 text-base"
              render={<Link href={groupPath(groupId, RECORD_GAME_SEGMENT)} />}
            >
              <PlusIcon />
              Record Game
            </Button>
          }
        >
          Once your first Game is recorded, everyone who played is ranked here
          by wins.
        </EmptyState>
      ) : (
        <LeaderboardBoard
          entries={entries}
          viewerPlayerId={viewerPlayerId}
          linksInGroup={groupId}
        />
      )}
      {canShare && <ShareLeaderboard groupId={groupId} groupName={groupName} />}
    </div>
  );
}
