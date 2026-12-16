"use client";

import { useSyncExternalStore } from "react";

import { formatPlayedOn, isoDate, localIsoDate } from "~/lib/played-on";

function subscribe() {
  return () => undefined;
}

export function PlayedOn({
  playedOn,
  className,
}: {
  playedOn: string;
  className?: string;
}) {
  const today = useSyncExternalStore(
    subscribe,
    () => localIsoDate(),
    () => isoDate(new Date()),
  );

  return (
    <time dateTime={playedOn} className={className}>
      {formatPlayedOn(playedOn, today)}
    </time>
  );
}
