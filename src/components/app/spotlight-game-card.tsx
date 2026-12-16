import { CrownIcon } from "lucide-react";

import { PlayedOn } from "~/components/app/played-on";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { AvatarGroup } from "~/components/ui/avatar";
import { Card } from "~/components/ui/card";
import {
  OUTCOME_COLOURS,
  outcomeLabel,
  outcomeOfGame,
} from "~/lib/head-to-head";
import { cn } from "~/lib/utils";
import { type RecordedGame } from "~/server/domain/game";

export function SpotlightGameCard({
  game,
  pair,
  pairNames,
}: {
  game: RecordedGame;
  pair: readonly [string, string];
  pairNames: readonly [string, string];
}) {
  const winner = game.players.find((player) => player.isWinner);
  if (!winner) return null;

  const isLit = (playerId: string) => pair.includes(playerId);
  const others = game.players
    .filter((player) => !player.isWinner)
    .sort((a, b) => Number(isLit(b.id)) - Number(isLit(a.id)));
  const outcome = outcomeOfGame(game, pair);

  return (
    <Card
      role="article"
      aria-label="Selected Game"
      className="flex-row items-center gap-6 px-4 py-4"
    >
      <div
        className={cn(
          "flex w-20 shrink-0 flex-col items-center gap-1",
          !isLit(winner.id) && "opacity-60",
        )}
      >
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
        <div className="flex min-h-6 items-center justify-between gap-2">
          <PlayedOn
            playedOn={game.playedOn}
            className="text-sm text-muted-foreground"
          />
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
              OUTCOME_COLOURS[outcome],
            )}
          >
            {outcomeLabel(outcome, pairNames)}
          </span>
        </div>
        <AvatarGroup
          role="img"
          aria-label={`Also played: ${others.map((player) => player.name).join(", ")}`}
        >
          {others.map((player) => (
            <PlayerAvatar
              key={player.id}
              player={player}
              className={cn(
                "size-10",
                isLit(player.id)
                  ? "ring-2 ring-foreground"
                  : "opacity-35 grayscale",
              )}
            />
          ))}
        </AvatarGroup>
      </div>
    </Card>
  );
}
