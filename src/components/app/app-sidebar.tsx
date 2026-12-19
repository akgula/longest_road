"use client";

import Link from "next/link";

import { SidebarAccountMenu } from "~/components/app/account-menu";
import { useLitTab } from "~/components/app/group-nav";
import {
  GROUP_TABS,
  groupPath,
  LEADERBOARD_SEGMENT,
  RECORD_GAME_TAB,
  type GroupTab,
  type SwitcherGroup,
} from "~/components/app/group-tabs";
import { SidebarGroupSwitcher } from "~/components/app/group-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "~/components/ui/sidebar";
import { cn } from "~/lib/utils";
import { type RouterOutputs } from "~/trpc/react";

const isLeaderboard = (tab: GroupTab) => tab.segment === LEADERBOARD_SEGMENT;

const SIDEBAR_TABS = [
  ...GROUP_TABS.filter((tab) => !isLeaderboard(tab)),
  ...GROUP_TABS.filter(isLeaderboard),
];

export function AppSidebar({
  current,
  groups,
  noTabLit,
}: {
  current: SwitcherGroup;
  groups: RouterOutputs["group"]["listMine"];
  noTabLit: boolean;
}) {
  const lit = useLitTab(noTabLit);
  const RecordIcon = RECORD_GAME_TAB.icon;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarGroupSwitcher current={current} groups={groups} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav aria-label="Group">
            <SidebarMenu className="gap-1">
              <SidebarMenuItem className="mb-1">
                <SidebarMenuButton
                  tooltip={RECORD_GAME_TAB.label}
                  render={
                    <Link
                      href={groupPath(current.id, RECORD_GAME_TAB.segment)}
                    />
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
                >
                  <RecordIcon />
                  <span>{RECORD_GAME_TAB.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {SIDEBAR_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = lit === tab.segment;
                return (
                  <SidebarMenuItem
                    key={tab.segment}
                    className={cn(isLeaderboard(tab) && !active && "xl:hidden")}
                  >
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={tab.label}
                      aria-current={active ? "page" : undefined}
                      render={
                        <Link href={groupPath(current.id, tab.segment)} />
                      }
                    >
                      <Icon />
                      <span>{tab.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarAccountMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
