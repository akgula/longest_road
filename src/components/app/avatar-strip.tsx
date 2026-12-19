"use client";

import { useEffect, useId, useRef, useState } from "react";

import { PlayerAvatar } from "~/components/app/player-avatar";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
} from "~/components/ui/carousel";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";

function useDial(api: CarouselApi, picked: number) {
  const [overflows, setOverflows] = useState(false);
  const centredOn = useRef(picked);

  useEffect(() => {
    if (!api) return;
    const measure = () =>
      setOverflows(api.canScrollPrev() || api.canScrollNext());
    measure();
    api.on("reInit", measure).on("resize", measure);
    return () => {
      api.off("reInit", measure).off("resize", measure);
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;
    api.reInit();
    if (centredOn.current >= 0) api.scrollTo(centredOn.current, true);
  }, [api, overflows]);

  useEffect(() => {
    if (!api || picked < 0 || picked === centredOn.current) return;
    centredOn.current = picked;
    api.scrollTo(picked);
  }, [api, picked]);

  return overflows;
}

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
  const [api, setApi] = useState<CarouselApi>();
  const overflows = useDial(
    api,
    players.findIndex((player) => player.id === picked),
  );

  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="text-center text-sm text-muted-foreground">
        {label}
      </span>
      <Carousel
        setApi={setApi}
        role="radiogroup"
        aria-labelledby={labelId}
        aria-roledescription={undefined}
        opts={{ loop: true, align: "center", skipSnaps: true }}
        className={cn(
          "-mx-4",
          overflows &&
            "[mask-image:linear-gradient(to_right,transparent,black_2.5rem,black_calc(100%-2.5rem),transparent)]",
        )}
      >
        <CarouselContent
          className={cn("ml-0 pt-1 pb-3", !overflows && "justify-center")}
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
                  "flex w-16 shrink-0 flex-col items-center gap-1 rounded-md py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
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
        </CarouselContent>
      </Carousel>
    </div>
  );
}
