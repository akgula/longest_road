import { UserButton } from "@clerk/nextjs";
import { TRPCError } from "@trpc/server";
import { notFound } from "next/navigation";

import {
  BottomNav,
  RecordGameButton,
  TopNav,
} from "~/components/app/group-nav";
import { GroupSwitcher } from "~/components/app/group-switcher";
import { api } from "~/trpc/server";

async function openGroup(groupId: string) {
  try {
    const group = await api.group.get({ groupId });
    await api.group.visit({ groupId });
    return group;
  } catch (error) {
    if (
      error instanceof TRPCError &&
      (error.code === "NOT_FOUND" || error.code === "BAD_REQUEST")
    ) {
      notFound();
    }
    throw error;
  }
}

export default async function GroupLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ groupId: string }>;
}>) {
  const { groupId } = await params;
  const group = await openGroup(groupId);
  const groups = await api.group.listMine();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-2 md:px-6">
          <GroupSwitcher current={group} groups={groups} />
          <TopNav groupId={group.id} />
          <div className="ml-auto flex items-center gap-2">
            <RecordGameButton groupId={group.id} />
            <div className="flex size-11 shrink-0 items-center justify-center">
              <UserButton />
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-6">
        {children}
      </main>
      <BottomNav groupId={group.id} />
    </div>
  );
}
