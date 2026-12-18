import { CrownIcon } from "lucide-react";

import { AlsoPlayed } from "~/components/app/also-played";
import { GameLink } from "~/components/app/game-link";
import { PlayedOn } from "~/components/app/played-on";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { StorylineTags } from "~/components/app/storyline-tags";
import { Card } from "~/components/ui/card";
import { countOfVp } from "~/lib/count-of-vp";
import { standingOf } from "~/lib/game-standing";
import { type GamePlayer, type StoriedGame } from "~/server/domain/game";

const MAX_TAGS_ON_CARD = 4;

function summaryOf(winner: GamePlayer, playerCount: number) {
  const players = `${playerCount} players`;
  return winner.finalScore === null
    ? players
    : `${countOfVp(winner.finalScore)} · ${players}`;
}

export function GameCard({ game, href }: { game: StoriedGame; href: string }) {
  const standing = standingOf(game);
  if (!standing) return null;
  const { winner, others } = standing;

  return (
    <Card className="relative flex-row items-center gap-6 px-4 py-4">
      <GameLink href={href} className="absolute inset-0">
        <span className="sr-only">
          Game #{game.number}, won by {winner.name}
        </span>
      </GameLink>
      <div className="pointer-events-none flex w-20 shrink-0 flex-col items-center gap-1">
        <CrownIcon
          aria-label="Winner"
          className="size-5 fill-primary/15 text-primary"
        />
        <PlayerAvatar player={winner} className="size-14 ring-2 ring-primary" />
        <span className="w-full truncate text-center text-sm font-semibold">
          {winner.name}
        </span>
      </div>
      <div className="pointer-events-none flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-medium text-muted-foreground tabular-nums">
            #{game.number}
          </span>
          <PlayedOn
            playedOn={game.playedOn}
            className="text-sm text-muted-foreground"
          />
        </div>
        <StorylineTags
          storylines={game.storylines}
          size="sm"
          max={MAX_TAGS_ON_CARD}
          className="pointer-events-auto relative self-start"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm text-muted-foreground">
            {summaryOf(winner, game.players.length)}
          </span>
          <AlsoPlayed players={others} avatarClassName="size-8" />
        </div>
      </div>
    </Card>
  );
}
