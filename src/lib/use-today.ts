"use client";

import { useSyncExternalStore } from "react";

import { isoDate, localIsoDate } from "~/lib/played-on";

function subscribe() {
  return () => undefined;
}

export function useToday() {
  return useSyncExternalStore(
    subscribe,
    () => localIsoDate(),
    () => isoDate(new Date()),
  );
}
