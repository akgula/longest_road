"use client";

import { formatPlayedOn } from "~/lib/played-on";
import { useToday } from "~/lib/use-today";

export function PlayedOn({
  playedOn,
  className,
}: {
  playedOn: string;
  className?: string;
}) {
  const today = useToday();

  return (
    <time dateTime={playedOn} className={className}>
      {formatPlayedOn(playedOn, today)}
    </time>
  );
}
