"use client";

import { formatFullDate } from "~/lib/played-on";
import { useToday } from "~/lib/use-today";

export function FullDate({
  playedOn,
  className,
}: {
  playedOn: string;
  className?: string;
}) {
  const today = useToday();

  return (
    <time dateTime={playedOn} className={className}>
      {formatFullDate(playedOn, today)}
    </time>
  );
}
