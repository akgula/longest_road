import { CrownIcon, SwordsIcon } from "lucide-react";
import Link from "next/link";

import { BackButton } from "~/components/app/back-button";
import { ChangeRole } from "~/components/app/change-role";
import { EmptyState } from "~/components/app/empty-state";
import { gamePath } from "~/components/app/game-page-origin";
import {
  groupPath,
  headToHeadPath,
  type PlayerPageOrigin,
  tabLabel,
} from "~/components/app/group-tabs";
import { InviteGuest } from "~/components/app/invite-guest";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { RoleBadge } from "~/components/app/role-badge";
import { StatFigures } from "~/components/app/stat-figures";
import { VictoryMedal } from "~/components/app/victory-medal";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { isGuest } from "~/lib/player-identity";
import { formatWinRate } from "~/lib/win-rate";
import { type PlayerSummary } from "~/server/domain/stats";

export function PlayerPage({
  groupId,
  summary,
  from,
  viewerPlayerId,
  canInvite,
  canChangeRole,
}: {
  groupId: string;
  summary: PlayerSummary;
  from: PlayerPageOrigin;
  viewerPlayerId: string;
  canInvite: boolean;
  canChangeRole: boolean;
}) {
  const { player, wins, games, winRate, victories } = summary;

  return (
    <div className="flex flex-col gap-6">
      <BackButton href={groupPath(groupId, from)} label={tabLabel(from)} />
      <div className="flex flex-col items-center gap-3 text-center">
        <PlayerAvatar player={player} className="size-20 text-2xl" />
        <h1 className="max-w-full text-2xl font-semibold break-words">
          {player.name}
        </h1>
        {isGuest(player) && <Badge variant="secondary">Guest</Badge>}
        <RoleBadge player={player} />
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
      {canChangeRole && <ChangeRole groupId={groupId} player={player} />}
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
                  href={gamePath(
                    { groupId, gameId: game.id },
                    {
                      from: "players",
                      playerId: player.id,
                      playerFrom: from,
                    },
                  )}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
