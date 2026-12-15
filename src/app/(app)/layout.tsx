import { UserButton } from "@clerk/nextjs";

import { GroupSwitcher } from "~/components/app/group-switcher";
import { api } from "~/trpc/server";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const groups = await api.group.listMine();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center gap-2 px-3 sm:px-6">
          <GroupSwitcher groups={groups} />
          <div className="ml-auto flex size-11 shrink-0 items-center justify-center">
            <UserButton
              userProfileMode="navigation"
              userProfileUrl="/profile"
            />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
