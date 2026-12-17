import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

import { playerPath } from "~/components/app/group-tabs";
import { PlayerRow } from "~/components/app/player-row";
import { RoleBadge } from "~/components/app/role-badge";
import { type DisplayedPlayer } from "~/server/domain/player";

export function PlayerList({
  groupId,
  players,
}: {
  groupId: string;
  players: DisplayedPlayer[];
}) {
  return (
    <ul className="flex flex-col divide-y">
      {players.map((player) => (
        <li key={player.id}>
          <Link
            href={playerPath(groupId, player.id, "players")}
            className="flex active:bg-muted"
          >
            <PlayerRow
              player={player}
              trailing={
                <span className="flex items-center gap-2">
                  <RoleBadge player={player} />
                  <ChevronRightIcon className="size-5 text-muted-foreground" />
                </span>
              }
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
