import { CrownIcon } from "lucide-react";

import { PlayerAvatar } from "~/components/app/player-avatar";
import { Card } from "~/components/ui/card";
import { wholePercents } from "~/lib/head-to-head";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";
import { type HeadToHeadRecord } from "~/server/domain/stats";

function noun(count: number, one: string, many: string) {
  return count === 1 ? one : many;
}

function plural(count: number, one: string, many: string) {
  return `${count} ${noun(count, one, many)}`;
}

function Side({
  player,
  shortName,
  wins,
  leads,
}: {
  player: DisplayedPlayer;
  shortName: string;
  wins: number;
  leads: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={`${shortName}: ${plural(wins, "win", "wins")}`}
      className="flex min-w-0 flex-col items-center gap-1"
    >
      <span className="flex h-6 items-end">
        {leads && (
          <CrownIcon
            role="img"
            aria-label="Leader"
            className="size-6 fill-primary/15 text-primary"
          />
        )}
      </span>
      <PlayerAvatar
        player={player}
        className={cn("size-14", leads && "ring-2 ring-primary")}
      />
      <span className="w-full truncate text-center text-base font-semibold">
        {shortName}
      </span>
      <span
        className={cn(
          "text-5xl font-semibold tabular-nums",
          leads && "text-primary",
        )}
      >
        {wins}
      </span>
      <span className="text-sm text-muted-foreground">
        {noun(wins, "win", "wins")}
      </span>
    </div>
  );
}

export function HeadToHeadScoreboard({
  first,
  second,
  shortNameOf,
  record: { wins, losses, draws },
}: {
  first: DisplayedPlayer;
  second: DisplayedPlayer;
  shortNameOf: (playerId: string) => string;
  record: Pick<HeadToHeadRecord, "wins" | "losses" | "draws">;
}) {
  const shared = wins + losses + draws;
  const share = (count: number) => `${(count / shared) * 100}%`;
  const [winsPercent, drawsPercent, lossesPercent] = wholePercents([
    wins,
    draws,
    losses,
  ]);

  return (
    <Card role="group" aria-label="Record" className="gap-6 px-6">
      <div className="grid grid-cols-3 items-end gap-2">
        <Side
          player={first}
          shortName={shortNameOf(first.id)}
          wins={wins}
          leads={wins > losses}
        />
        <div
          role="group"
          aria-label={plural(draws, "draw", "draws")}
          className="flex flex-col items-center gap-1 pb-0.5 text-muted-foreground"
        >
          <span className="text-2xl font-semibold tabular-nums">{draws}</span>
          <span className="text-sm">{noun(draws, "draw", "draws")}</span>
        </div>
        <Side
          player={second}
          shortName={shortNameOf(second.id)}
          wins={losses}
          leads={losses > wins}
        />
      </div>
      <div aria-hidden className="flex flex-col gap-1.5">
        <div className="flex h-2 overflow-hidden rounded-full">
          <span className="bg-primary" style={{ width: share(wins) }} />
          <span className="bg-muted" style={{ width: share(draws) }} />
          <span className="bg-foreground/70" style={{ width: share(losses) }} />
        </div>
        <div className="flex justify-between gap-2 text-xs text-muted-foreground tabular-nums">
          <span>
            {shortNameOf(first.id)} {winsPercent}%
          </span>
          <span>Draws {drawsPercent}%</span>
          <span>
            {shortNameOf(second.id)} {lossesPercent}%
          </span>
        </div>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        {plural(shared, "Shared Game", "Shared Games")}
      </p>
    </Card>
  );
}
