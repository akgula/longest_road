"use client";

import { CheckIcon } from "lucide-react";

import { PlayerRow } from "~/components/app/player-row";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";

export function PlayerPicker({
  players,
  selected,
  onToggle,
  max,
  footer,
}: {
  players: DisplayedPlayer[];
  selected: readonly string[];
  onToggle: (playerId: string) => void;
  max: number;
  footer?: React.ReactNode;
}) {
  const full = selected.length >= max;

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {players.map((player) => {
        const isSelected = selected.includes(player.id);
        return (
          <li key={player.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              disabled={!isSelected && full}
              onClick={() => onToggle(player.id)}
              className={cn(
                "flex w-full items-center gap-3 px-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted disabled:opacity-40",
                isSelected && "bg-primary/5",
              )}
            >
              <PlayerRow
                player={player}
                trailing={
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full border-2",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/40",
                    )}
                  >
                    {isSelected && (
                      <CheckIcon className="size-4" strokeWidth={3} />
                    )}
                  </span>
                }
              />
            </button>
          </li>
        );
      })}
      {footer && <li>{footer}</li>}
    </ul>
  );
}
