import { ChevronLeftIcon, CrownIcon, SwordsIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "~/components/app/empty-state";
import {
  gamePath,
  groupPath,
  headToHeadPath,
  type PlayerPageOrigin,
} from "~/components/app/group-tabs";
import { InviteGuest } from "~/components/app/invite-guest";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { StatFigures } from "~/components/app/stat-figures";
import { VictoryMedal } from "~/components/app/victory-medal";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { isGuest } from "~/lib/player-identity";
import { formatWinRate } from "~/lib/win-rate";
import { type PlayerSummary } from "~/server/domain/stats";

const BACK_LABELS: Record<PlayerPageOrigin, string> = {
  leaderboard: "Leaderboard",
  players: "Players",
};

export function PlayerPage({
  groupId,
  summary,
  from,
  viewerPlayerId,
  canInvite,
}: {
  groupId: string;
  summary: PlayerSummary;
  from: PlayerPageOrigin;
  viewerPlayerId: string;
  canInvite: boolean;
}) {
  const { player, wins, games, winRate, victories } = summary;

  return (
    <div className="flex flex-col gap-6">
      <Button
        variant="ghost"
        nativeButton={false}
        className="h-11 self-start px-2 text-base text-muted-foreground"
        render={<Link href={groupPath(groupId, from)} />}
      >
        <ChevronLeftIcon />
        {BACK_LABELS[from]}
      </Button>
      <div className="flex flex-col items-center gap-3 text-center">
        <PlayerAvatar player={player} className="size-20 text-2xl" />
        <h1 className="max-w-full text-2xl font-semibold break-words">
          {player.name}
        </h1>
        {isGuest(player) && <Badge variant="secondary">Guest</Badge>}
      </div>
      <StatFigures
        figures={[
          { label: "Wins", value: wins },
          { label: "Games", value: games },
          { label: "Win Rate", value: formatWinRate(winRate) },
        ]}
      />
      {player.id !== viewerPlayerId && (
        <Button
          variant="outline"
          nativeButton={false}
          className="h-11 w-full text-base"
          render={
            <Link
              href={headToHeadPath(groupId, {
                first: viewerPlayerId,
                second: player.id,
              })}
            />
          }
        >
          <SwordsIcon />
          Head-to-Head with you
        </Button>
      )}
      {canInvite && (
        <InviteGuest groupId={groupId} guest={player} games={games} />
      )}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Victories</h2>
        {victories.length === 0 ? (
          <EmptyState icon={CrownIcon} title="No victories yet">
            {player.name}&apos;s first win will show up here.
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-3 gap-x-3 gap-y-6">
            {victories.map((game) => (
              <li key={game.id}>
                <VictoryMedal
                  game={game}
                  href={gamePath(groupId, game.id, {
                    from: "players",
                    playerId: player.id,
                    playerFrom: from,
                  })}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
