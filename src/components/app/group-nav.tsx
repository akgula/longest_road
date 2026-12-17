"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useSelectedLayoutSegments } from "next/navigation";

import { litTab } from "~/components/app/game-page-origin";
import {
  GROUP_TABS,
  groupPath,
  RECORD_GAME_SEGMENT,
  type GroupTab,
} from "~/components/app/group-tabs";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

function useLitTab(noTabLit: boolean) {
  const lit = litTab(useSelectedLayoutSegments(), useSearchParams());
  return noTabLit ? undefined : lit;
}

function TabLink({
  groupId,
  tab,
  active,
  className,
}: {
  groupId: string;
  tab: GroupTab;
  active: boolean;
  className?: string;
}) {
  const Icon = tab.icon;
  return (
    <Button
      variant="ghost"
      nativeButton={false}
      aria-current={active ? "page" : undefined}
      className={cn(
        active ? "font-semibold text-primary" : "text-muted-foreground",
        className,
      )}
      render={<Link href={groupPath(groupId, tab.segment)} />}
    >
      <Icon strokeWidth={active ? 2.5 : 2} />
      {tab.label}
    </Button>
  );
}

export function BottomNav({
  groupId,
  noTabLit = false,
}: {
  groupId: string;
  noTabLit?: boolean;
}) {
  const segment = useLitTab(noTabLit);
  const tabLinks = GROUP_TABS.map((tab) => (
    <TabLink
      key={tab.segment}
      groupId={groupId}
      tab={tab}
      active={segment === tab.segment}
      className="h-14 flex-col gap-1 px-0 text-xs [&_svg:not([class*='size-'])]:size-5"
    />
  ));

  return (
    <nav
      aria-label="Group"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-5 items-center px-1">
        {tabLinks.slice(0, 2)}
        <div className="flex justify-center">
          <Button
            nativeButton={false}
            aria-label="Record Game"
            className="size-12 rounded-full [&_svg:not([class*='size-'])]:size-6"
            render={<Link href={groupPath(groupId, RECORD_GAME_SEGMENT)} />}
          >
            <PlusIcon />
          </Button>
        </div>
        {tabLinks.slice(2)}
      </div>
    </nav>
  );
}

export function TopNav({
  groupId,
  noTabLit = false,
}: {
  groupId: string;
  noTabLit?: boolean;
}) {
  const segment = useLitTab(noTabLit);

  return (
    <nav aria-label="Group" className="hidden items-center gap-1 md:flex">
      {GROUP_TABS.map((tab) => (
        <TabLink
          key={tab.segment}
          groupId={groupId}
          tab={tab}
          active={segment === tab.segment}
          className="h-9 px-3"
        />
      ))}
    </nav>
  );
}

export function RecordGameButton({ groupId }: { groupId: string }) {
  return (
    <Button
      nativeButton={false}
      className="hidden h-9 px-3 md:inline-flex"
      render={<Link href={groupPath(groupId, RECORD_GAME_SEGMENT)} />}
    >
      <PlusIcon />
      Record Game
    </Button>
  );
}
