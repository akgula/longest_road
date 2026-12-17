import { AccountMenu } from "~/components/app/account-menu";
import {
  BottomNav,
  RecordGameButton,
  TopNav,
} from "~/components/app/group-nav";
import { type SwitcherGroup } from "~/components/app/group-tabs";
import { GroupSwitcher } from "~/components/app/group-switcher";
import { type RouterOutputs } from "~/trpc/react";

export function AppFrame({
  current,
  groups,
  outsideGroup = false,
  children,
}: {
  current: SwitcherGroup;
  groups: RouterOutputs["group"]["listMine"];
  outsideGroup?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-2 md:px-6">
          <GroupSwitcher current={current} groups={groups} />
          <TopNav groupId={current.id} noTabLit={outsideGroup} />
          <div className="ml-auto flex items-center gap-2">
            <RecordGameButton groupId={current.id} />
            <AccountMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-6">
        {children}
      </main>
      <BottomNav groupId={current.id} noTabLit={outsideGroup} />
    </div>
  );
}
