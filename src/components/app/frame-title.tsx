"use client";

import { useLitTab } from "~/components/app/group-nav";
import { GROUP_TABS, RECORD_GAME_SEGMENT } from "~/components/app/group-tabs";

function titleOf(segment: string | undefined) {
  if (segment === RECORD_GAME_SEGMENT) return "Record Game";
  return GROUP_TABS.find((tab) => tab.segment === segment)?.label;
}

export function FrameTitle({ noTabLit }: { noTabLit: boolean }) {
  const title = titleOf(useLitTab(noTabLit));
  return <span className="truncate text-base font-semibold">{title}</span>;
}
