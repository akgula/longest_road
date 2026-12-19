import { cookies } from "next/headers";

import { AccountMenu } from "~/components/app/account-menu";
import { AppSidebar } from "~/components/app/app-sidebar";
import { FrameTitle } from "~/components/app/frame-title";
import { BottomNav } from "~/components/app/group-nav";
import { type SwitcherGroup } from "~/components/app/group-tabs";
import { GroupSwitcher } from "~/components/app/group-switcher";
import { PinnedLeaderboard } from "~/components/app/pinned-leaderboard";
import { Separator } from "~/components/ui/separator";
import { SidebarProvider, SidebarTrigger } from "~/components/ui/sidebar";
import { TooltipProvider } from "~/components/ui/tooltip";
import { type RouterOutputs } from "~/trpc/react";

const SIDEBAR_COOKIE = "sidebar_state";

export async function AppFrame({
  current,
  groups,
  noTabLit = false,
  title,
  pinLeaderboard = false,
  children,
}: {
  current: SwitcherGroup;
  groups: RouterOutputs["group"]["listMine"];
  noTabLit?: boolean;
  title?: string;
  pinLeaderboard?: boolean;
  children: React.ReactNode;
}) {
  const sidebarOpen = (await cookies()).get(SIDEBAR_COOKIE)?.value !== "false";

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={sidebarOpen}>
        <AppSidebar current={current} groups={groups} noTabLit={noTabLit} />
        <div className="flex min-w-0 flex-1 flex-col md:h-svh">
          <header className="sticky top-0 z-40 border-b bg-background md:hidden">
            <div className="flex h-14 w-full items-center gap-2 px-2">
              <GroupSwitcher current={current} groups={groups} />
              <div className="ml-auto">
                <AccountMenu />
              </div>
            </div>
          </header>
          <header className="hidden h-14 shrink-0 items-center gap-2 border-b px-4 md:flex">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 h-4 self-center"
            />
            <FrameTitle noTabLit={noTabLit} title={title} />
          </header>
          <div className="flex flex-1 md:min-h-0">
            <main className="min-w-0 flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:overflow-y-auto md:px-8 md:pb-6">
              {children}
            </main>
            {pinLeaderboard && <PinnedLeaderboard groupId={current.id} />}
          </div>
        </div>
        <BottomNav groupId={current.id} noTabLit={noTabLit} />
      </SidebarProvider>
    </TooltipProvider>
  );
}
