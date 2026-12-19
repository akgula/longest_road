import { CrownIcon } from "lucide-react";

import { AlsoPlayed } from "~/components/app/also-played";
import { GameLink } from "~/components/app/game-link";
import { PlayedOn } from "~/components/app/played-on";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { StorylineTags } from "~/components/app/storyline-tags";
import { Card } from "~/components/ui/card";
import { countOfVp } from "~/lib/count-of-vp";
import { standingOf } from "~/lib/game-standing";
import {
  OUTCOME_COLOURS,
  outcomeLabel,
  outcomeOfGame,
  type PlayerPair,
} from "~/lib/head-to-head";
import { cn } from "~/lib/utils";
import { type GamePlayer, type StoriedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";

const MAX_TAGS_ON_CARD = 4;

function summaryOf(winner: GamePlayer, playerCount: number) {
  const players = `${playerCount} players`;
  return winner.finalScore === null
    ? players
    : `${countOfVp(winner.finalScore)} · ${players}`;
}

interface GameCardProps {
  game: StoriedGame;
  href: string;
}

interface GameCardBaseProps extends GameCardProps {
  winner: GamePlayer;
  winnerName: string;
  winnerDimmed?: boolean;
  others: DisplayedPlayer[];
  avatarClassName: string | ((player: DisplayedPlayer) => string);
  tag: React.ReactNode;
  linkLabel: string;
  selected?: boolean;
  className?: string;
}

function GameCardBase({
  game,
  href,
  winner,
  winnerName,
  winnerDimmed = false,
  others,
  avatarClassName,
  tag,
  linkLabel,
  selected = false,
  className,
}: GameCardBaseProps) {
  return (
    <Card
      role="article"
      aria-label={`Game #${game.number}`}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "relative flex-row items-center gap-6 px-4 py-4",
        selected && "md:ring-2 md:ring-primary",
        className,
      )}
    >
      <GameLink href={href} className="absolute inset-0">
        <span className="sr-only">{linkLabel}</span>
      </GameLink>
      <div
        className={cn(
          "pointer-events-none flex w-20 shrink-0 flex-col items-center gap-1",
          winnerDimmed && "opacity-60",
        )}
      >
        <CrownIcon
          aria-label="Winner"
          className="size-5 fill-primary/15 text-primary"
        />
        <PlayerAvatar player={winner} className="size-14 ring-2 ring-primary" />
        <span className="w-full truncate text-center text-sm font-semibold">
          {winnerName}
        </span>
      </div>
      <div className="pointer-events-none flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex min-h-6 items-center justify-between gap-2">
          {tag}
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
          <AlsoPlayed players={others} avatarClassName={avatarClassName} />
        </div>
      </div>
    </Card>
  );
}

export function GameCard({ game, href }: GameCardProps) {
  const standing = standingOf(game);
  if (!standing) return null;
  const { winner, others } = standing;

  return (
    <GameCardBase
      game={game}
      href={href}
      winner={winner}
      winnerName={winner.name}
      others={others}
      avatarClassName="size-8"
      linkLabel={`Game #${game.number}, won by ${winner.name}`}
      tag={
        <span className="text-sm font-medium text-muted-foreground tabular-nums">
          #{game.number}
        </span>
      }
    />
  );
}

interface HeadToHeadGameCardProps extends GameCardProps {
  pair: PlayerPair;
  shortNameOf: (playerId: string) => string;
  selected: boolean;
  className?: string;
}

export function HeadToHeadGameCard({
  game,
  href,
  pair,
  shortNameOf,
  selected,
  className,
}: HeadToHeadGameCardProps) {
  const standing = standingOf(game);
  if (!standing) return null;
  const { winner } = standing;

  const isLit = (playerId: string) => pair.includes(playerId);
  const others = [...standing.others].sort(
    (a, b) => Number(isLit(b.id)) - Number(isLit(a.id)),
  );
  const outcome = outcomeOfGame(game, pair);
  const result = outcomeLabel(outcome, pair, shortNameOf);

  return (
    <GameCardBase
      game={game}
      href={href}
      winner={winner}
      winnerName={shortNameOf(winner.id)}
      winnerDimmed={!isLit(winner.id)}
      others={others}
      avatarClassName={(player) =>
        cn(
          "size-8",
          isLit(player.id) ? "ring-2 ring-foreground" : "opacity-35 grayscale",
        )
      }
      linkLabel={`Game #${game.number}: ${result}`}
      selected={selected}
      className={className}
      tag={
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
            OUTCOME_COLOURS[outcome],
          )}
        >
          {result}
        </span>
      }
    />
  );
}
