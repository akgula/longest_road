import { CrownIcon } from "lucide-react";

import { PlayedOn } from "~/components/app/played-on";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { AvatarGroup } from "~/components/ui/avatar";
import { Card } from "~/components/ui/card";
import { type RecordedGame } from "~/server/domain/game";

export function GameCard({ game }: { game: RecordedGame }) {
  const winner = game.players.find((player) => player.isWinner);
  const others = game.players.filter((player) => !player.isWinner);
  if (!winner) return null;

  return (
    <Card className="flex-row items-center gap-6 px-4 py-4">
      <div className="flex w-20 shrink-0 flex-col items-center gap-1">
        <CrownIcon
          aria-label="Winner"
          className="size-5 fill-primary/15 text-primary"
        />
        <PlayerAvatar player={winner} className="size-14 ring-2 ring-primary" />
        <span className="w-full truncate text-center text-sm font-semibold">
          {winner.name}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <PlayedOn
          playedOn={game.playedOn}
          className="text-sm text-muted-foreground"
        />
        <AvatarGroup
          role="img"
          aria-label={`Also played: ${others.map((player) => player.name).join(", ")}`}
        >
          {others.map((player) => (
            <PlayerAvatar key={player.id} player={player} className="size-10" />
          ))}
        </AvatarGroup>
      </div>
    </Card>
  );
}
