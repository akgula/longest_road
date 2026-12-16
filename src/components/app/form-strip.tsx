"use client";

import { useEffect, useRef } from "react";

import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";
import { formatPlayedOn } from "~/lib/played-on";
import { OUTCOME_COLOURS, type Outcome } from "~/lib/head-to-head";
import { useToday } from "~/lib/use-today";
import { cn } from "~/lib/utils";

export interface FormDot {
  id: string;
  playedOn: string;
  outcome: Outcome;
  label: string;
}

const LETTERS: Record<Outcome, string> = { first: "W", second: "L", draw: "D" };

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  month: "short",
});

function monthOf(playedOn: string, today: string) {
  const month = monthFormat.format(new Date(`${playedOn}T12:00:00Z`));
  return playedOn.slice(0, 4) === today.slice(0, 4)
    ? month
    : `${month} ${playedOn.slice(2, 4)}`;
}

export function FormStrip({
  label,
  dots,
  selected,
  onSelect,
}: {
  label: string;
  dots: FormDot[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const today = useToday();
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = rowRef.current?.closest(
      "[data-slot=scroll-area-viewport]",
    );
    if (viewport) viewport.scrollLeft = viewport.scrollWidth;
  }, []);

  return (
    <ScrollArea className="-mx-4">
      <div
        ref={rowRef}
        role="group"
        aria-label={label}
        className="flex w-max px-4 pt-1 pb-3"
      >
        {dots.map((dot, index) => {
          const firstOfMonth =
            dots[index - 1]?.playedOn.slice(0, 7) !== dot.playedOn.slice(0, 7);
          return (
            <button
              key={dot.id}
              type="button"
              aria-label={`${dot.label}, ${formatPlayedOn(dot.playedOn, today)}`}
              aria-pressed={dot.id === selected}
              onClick={() => onSelect(dot.id)}
              className="flex w-11 flex-col items-center gap-1 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-xs font-semibold",
                  OUTCOME_COLOURS[dot.outcome],
                  dot.id === selected && "ring-2 ring-ring ring-offset-2",
                )}
              >
                {LETTERS[dot.outcome]}
              </span>
              <span className="h-3 text-[10px] leading-3 whitespace-nowrap text-muted-foreground">
                {firstOfMonth && monthOf(dot.playedOn, today)}
              </span>
            </button>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
