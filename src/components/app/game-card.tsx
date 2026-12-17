import { CrownIcon } from "lucide-react";

import { AlsoPlayed } from "~/components/app/also-played";
import { GameLink } from "~/components/app/game-link";
import { PlayedOn } from "~/components/app/played-on";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { Card } from "~/components/ui/card";
import { type RecordedGame } from "~/server/domain/game";

export function GameCard({ game, href }: { game: RecordedGame; href: string }) {
  const winner = game.players.find((player) => player.isWinner);
  const others = game.players.filter((player) => !player.isWinner);
  if (!winner) return null;

  return (
    <GameLink href={href}>
      <Card className="flex-row items-center gap-6 px-4 py-4">
        <div className="flex w-20 shrink-0 flex-col items-center gap-1">
          <CrownIcon
            aria-label="Winner"
            className="size-5 fill-primary/15 text-primary"
          />
          <PlayerAvatar
            player={winner}
            className="size-14 ring-2 ring-primary"
          />
          <span className="w-full truncate text-center text-sm font-semibold">
            {winner.name}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-end gap-3">
          <PlayedOn
            playedOn={game.playedOn}
            className="text-sm text-muted-foreground"
          />
          <AlsoPlayed players={others} avatarClassName="size-10" />
        </div>
      </Card>
    </GameLink>
  );
}
