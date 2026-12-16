import { CrownIcon } from "lucide-react";

import { PlayedOn } from "~/components/app/played-on";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { AvatarGroup } from "~/components/ui/avatar";
import { type RecordedGame } from "~/server/domain/game";

export function VictoryMedal({ game }: { game: RecordedGame }) {
  const others = game.players.filter((player) => !player.isWinner);

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 ring-2 ring-primary">
        <CrownIcon className="size-7 fill-primary/15 text-primary" />
      </span>
      <PlayedOn playedOn={game.playedOn} className="text-sm font-medium" />
      <AvatarGroup
        role="img"
        aria-label={`Also played: ${others.map((player) => player.name).join(", ")}`}
      >
        {others.map((player) => (
          <PlayerAvatar
            key={player.id}
            player={player}
            className="size-6 text-xs"
          />
        ))}
      </AvatarGroup>
    </div>
  );
}
