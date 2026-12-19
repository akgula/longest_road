"use client";

import { useLitTab } from "~/components/app/group-nav";
import { tabLabel } from "~/components/app/group-tabs";

export function FrameTitle({ noTabLit }: { noTabLit: boolean }) {
  const lit = useLitTab(noTabLit);
  return (
    <span className="truncate text-base font-semibold">
      {lit && tabLabel(lit)}
    </span>
  );
}
