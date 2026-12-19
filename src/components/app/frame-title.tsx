"use client";

import { useLitTab } from "~/components/app/group-nav";
import { tabLabel } from "~/components/app/group-tabs";

export function FrameTitle({
  noTabLit,
  title,
}: {
  noTabLit: boolean;
  title?: string;
}) {
  const lit = useLitTab(noTabLit);
  return (
    <span className="truncate text-base font-semibold">
      {title ?? (lit && tabLabel(lit))}
    </span>
  );
}
