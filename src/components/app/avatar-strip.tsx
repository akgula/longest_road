"use client";

import { useId } from "react";

import { PlayerAvatar } from "~/components/app/player-avatar";
import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";

export function AvatarStrip({
  label,
  players,
  shortNameOf,
  picked,
  unavailable,
  onPick,
}: {
  label: string;
  players: DisplayedPlayer[];
  shortNameOf: (playerId: string) => string;
  picked: string | null;
  unavailable: string | null;
  onPick: (playerId: string) => void;
}) {
  const labelId = useId();

  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="text-sm text-muted-foreground">
        {label}
      </span>
      <ScrollArea className="-mx-4">
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          className="flex w-max px-4 pt-1 pb-3"
        >
          {players.map((player) => {
            const isPicked = player.id === picked;
            const isUnavailable = player.id === unavailable;
            return (
              <button
                key={player.id}
                type="button"
                role="radio"
                aria-checked={isPicked}
                aria-label={player.name}
                disabled={isUnavailable}
                onClick={() => {
                  if (!isPicked) onPick(player.id);
                }}
                className={cn(
                  "flex w-16 flex-col items-center gap-1 rounded-md py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isUnavailable && "opacity-30",
                  !isPicked && !isUnavailable && "opacity-70",
                )}
              >
                <PlayerAvatar
                  player={player}
                  className={cn(
                    "size-12",
                    isPicked && "ring-2 ring-primary ring-offset-2",
                  )}
                />
                <span
                  className={cn(
                    "w-full truncate text-center text-sm",
                    isPicked
                      ? "font-semibold text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {shortNameOf(player.id)}
                </span>
              </button>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
