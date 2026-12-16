import { CrownIcon, PlusIcon, TrophyIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "~/components/app/empty-state";
import {
  groupPath,
  playerPath,
  RECORD_GAME_SEGMENT,
} from "~/components/app/group-tabs";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { shortNames } from "~/lib/short-names";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { formatWinRate } from "~/lib/win-rate";
import { type Standing } from "~/server/domain/stats";

const numberColumn = "shrink-0 text-right tabular-nums";

function Rank({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <CrownIcon role="img" aria-label="1" className="size-5 text-primary" />
    );
  }
  return <>{rank}</>;
}

export function Leaderboard({
  groupId,
  standings,
  viewerPlayerId,
}: {
  groupId: string;
  standings: Standing[];
  viewerPlayerId: string;
}) {
  if (standings.length === 0) {
    return (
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
        Once your first Game is recorded, everyone who played is ranked here by
        wins.
      </EmptyState>
    );
  }

  const names = shortNames(standings.map((standing) => standing.player.name));

  return (
    <div className="flex flex-col">
      <div
        aria-hidden
        className="flex items-end gap-3 border-b px-2 pb-2 text-xs text-muted-foreground"
      >
        <span className="w-5 shrink-0 text-center">#</span>
        <span className="flex-1">Player</span>
        <span className={cn(numberColumn, "w-10")}>Wins</span>
        <span className={cn(numberColumn, "w-10")}>Games</span>
        <span className={cn(numberColumn, "w-12")}>Win Rate</span>
      </div>
      <ol className="flex flex-col divide-y">
        {standings.map((standing, index) => {
          const { rank, player, wins, games, winRate } = standing;
          const isViewer = player.id === viewerPlayerId;
          const winRateText = formatWinRate(winRate);
          return (
            <li key={player.id}>
              <Link
                href={playerPath(groupId, player.id, "leaderboard")}
                aria-current={isViewer ? "true" : undefined}
                aria-label={`${rank}. ${player.name}: ${wins} wins, ${games} Games, ${winRateText} Win Rate`}
                className={cn(
                  "flex min-h-12 items-center gap-3 px-2 py-1.5 active:bg-muted",
                  isViewer && "bg-primary/5",
                )}
              >
                <span className="flex w-5 shrink-0 justify-center text-sm text-muted-foreground tabular-nums">
                  <Rank rank={rank} />
                </span>
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <PlayerAvatar player={player} />
                  <span
                    className={cn(
                      "truncate text-base",
                      rank === 1 && "font-semibold",
                    )}
                  >
                    {names[index]}
                  </span>
                </span>
                <span className={cn(numberColumn, "w-10 font-semibold")}>
                  {wins}
                </span>
                <span
                  className={cn(numberColumn, "w-10 text-muted-foreground")}
                >
                  {games}
                </span>
                <span
                  className={cn(numberColumn, "w-12 text-muted-foreground")}
                >
                  {winRateText}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
