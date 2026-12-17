import { CrownIcon } from "lucide-react";

import { AlsoPlayed } from "~/components/app/also-played";
import { GameLink } from "~/components/app/game-link";
import { PlayedOn } from "~/components/app/played-on";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { Card } from "~/components/ui/card";
import { standingOf } from "~/lib/game-standing";
import {
  OUTCOME_COLOURS,
  outcomeLabel,
  outcomeOfGame,
  type PlayerPair,
} from "~/lib/head-to-head";
import { cn } from "~/lib/utils";
import { type RecordedGame } from "~/server/domain/game";

export function SpotlightGameCard({
  game,
  pair,
  shortNameOf,
  href,
}: {
  game: RecordedGame;
  href: string;
  pair: PlayerPair;
  shortNameOf: (playerId: string) => string;
}) {
  const standing = standingOf(game);
  if (!standing) return null;
  const { winner } = standing;

  const isLit = (playerId: string) => pair.includes(playerId);
  const others = [...standing.others].sort(
    (a, b) => Number(isLit(b.id)) - Number(isLit(a.id)),
  );
  const outcome = outcomeOfGame(game, pair);

  return (
    <GameLink href={href}>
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
          <PlayerAvatar
            player={winner}
            className="size-14 ring-2 ring-primary"
          />
          <span className="w-full truncate text-center text-sm font-semibold">
            {shortNameOf(winner.id)}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-end gap-3">
          <div className="flex min-h-6 w-full items-center justify-between gap-2">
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
              {outcomeLabel(outcome, pair, shortNameOf)}
            </span>
          </div>
          <AlsoPlayed
            players={others}
            avatarClassName={(player) =>
              cn(
                "size-10",
                isLit(player.id)
                  ? "ring-2 ring-foreground"
                  : "opacity-35 grayscale",
              )
            }
          />
        </div>
      </Card>
    </GameLink>
  );
}
