import { auth } from "@clerk/nextjs/server";
import { type Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountMenu } from "~/components/app/account-menu";
import { groupPath } from "~/components/app/group-tabs";
import { InviteCard } from "~/components/app/invite-card";
import { api } from "~/trpc/server";

export const metadata: Metadata = {
  title: "You're invited · Longest Road",
  robots: { index: false },
};

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ accept?: string | string[] }>;
}) {
  const { token } = await params;
  const { accept } = await searchParams;
  const { userId } = await auth();
  const view = await api.invite.lookup({ token });
  if (view.state === "joined") redirect(groupPath(view.groupId, "games"));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4 md:px-6">
          <Link href="/" className="text-base font-semibold">
            Longest Road
          </Link>
          {userId && (
            <div className="ml-auto">
              <AccountMenu />
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <InviteCard token={token} view={view} autoAccept={accept === "1"} />
      </main>
    </div>
  );
}
